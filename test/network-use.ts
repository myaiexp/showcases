// Finds what a source file could send over the network: request APIs, remote hosts, remote loads
import { parseSync } from 'vite';

export interface NetworkUse {
  /** A request API ('fetch'), a host named in a string ('cdn.lib.dev'), or 'load from <host>'. */
  use: string;
  line: number;
}

const CONSTRUCTORS = new Set(['XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport']);
const GLOBALS = new Set(['window', 'globalThis', 'self']);
/** Attributes the browser requests as soon as they are set. */
const LOADING = new Set(['src', 'srcset', 'poster']);

/** Files without any of these have nothing to find, and skip the parser (most of the repo). */
const CANDIDATE =
  /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|WebTransport|sendBeacon|importScripts)\b|\b(?:https?|wss?):\/\/|['"`(=]\s*\/\/[a-z0-9]/i;

const HOST = String.raw`([a-z0-9-]+(?:\.[a-z0-9-]+)+)`;
/** An absolute URL anywhere in a string, or a protocol-relative one where a value starts. */
const ADDRESS = new RegExp(String.raw`(?:\b(?:https?|wss?):|^\s*|["'(=]\s*)\/\/${HOST}`, 'gi');
const VALUE = new RegExp(String.raw`^\s*(?:https?:)?\/\/${HOST}`, 'i');
const HTML_LOAD = new RegExp(String.raw`<[a-z][^<>]*\s(?:src|srcset|poster)\s*=\s*["']?(?:https?:)?\/\/${HOST}`, 'gi');
const CSS_LOAD = new RegExp(String.raw`(?:(?<![\w$.-])url\(|@import)\s*["']?(?:https?:)?\/\/${HOST}`, 'gi');

/**
 * Names set aside by RFC 2606 and 6761, which docs use as placeholders and nobody can own, and
 * www.w3.org, whose URLs name XML namespaces. Loading from one is still reported as a load.
 */
const isPlaceholder = (host: string): boolean =>
  /(?:^|\.)(?:example\.(?:com|net|org)|example|test|invalid|localhost)$/.test(host) || host === 'www.w3.org';

const hostsIn = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((m) => m[1]!.toLowerCase());

type Node = { type: string; start: number } & Record<string, unknown>;
const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && typeof (value as Node).type === 'string';

/** The text of a string literal or template chunk, or of the first chunk of a template. */
function textOf(node: unknown): string | null {
  if (!isNode(node)) return null;
  if (node.type === 'Literal') return typeof node['value'] === 'string' ? node['value'] : null;
  if (node.type === 'TemplateElement') return (node['value'] as { cooked: string | null }).cooked;
  if (node.type === 'TemplateLiteral') return textOf((node['quasis'] as unknown[])[0]);
  return null;
}

/** The name an identifier, a `.name` / `['name']` member or an object key goes by. */
function nameOf(node: unknown): string | null {
  if (!isNode(node)) return null;
  if (node.type === 'Identifier' || node.type === 'JSXIdentifier') return node['name'] as string;
  if (node.type === 'MemberExpression') {
    return node['computed'] ? textOf(node['property']) : nameOf(node['property']);
  }
  return textOf(node);
}

/** The global a callee names: `fetch`, `window.fetch`; null for a method of another object. */
function globalName(callee: unknown): string | null {
  if (!isNode(callee)) return null;
  if (callee.type === 'MemberExpression' && !GLOBALS.has(nameOf(callee['object']) ?? '')) return null;
  return nameOf(callee);
}

/** What one syntax node uses, not counting the nodes inside it. */
function usesOf(node: Node): string[] {
  switch (node.type) {
    case 'CallExpression': {
      const { callee, arguments: args } = node as unknown as { callee: unknown; arguments: unknown[] };
      const called = globalName(callee);
      if (called === 'fetch' || called === 'importScripts') return [called];
      if (nameOf(callee) === 'sendBeacon') return ['sendBeacon'];
      return nameOf(callee) === 'setAttribute' ? loadOf(textOf(args[0]), args[1]) : [];
    }
    case 'NewExpression': {
      const name = globalName(node['callee']);
      return name !== null && CONSTRUCTORS.has(name) ? [name] : [];
    }
    case 'AssignmentExpression':
      return loadOf(nameOf(node['left']), node['right']);
    case 'Property':
      return loadOf(nameOf(node['key']), node['value']);
    case 'JSXAttribute':
      return loadOf(nameOf(node['name']), node['value']);
    case 'Literal':
    case 'TemplateElement': {
      const text = textOf(node) ?? '';
      const loads = [...hostsIn(text, HTML_LOAD), ...hostsIn(text, CSS_LOAD)].map((host) => `load from ${host}`);
      return [...loads, ...hostsIn(text, ADDRESS).filter((host) => !isPlaceholder(host))];
    }
    default:
      return [];
  }
}

function loadOf(attribute: string | null, value: unknown): string[] {
  if (attribute === null || !LOADING.has(attribute)) return [];
  const host = VALUE.exec(textOf(value) ?? '')?.[1];
  return host ? [`load from ${host.toLowerCase()}`] : [];
}

/**
 * Every network use in one .ts, .tsx or .css file, each reported once, on its first line. Code is
 * parsed, so a comment or sample code inside a string is not taken for a call. An address that is
 * put together at run time (`'https://' + host`) is not seen.
 */
export function networkUses(file: string, source: string): NetworkUse[] {
  const first = new Map<string, number>();
  const add = (use: string, offset: number): void => {
    if (!first.has(use)) first.set(use, source.slice(0, offset).split('\n').length);
  };

  if (file.endsWith('.css')) {
    // Blanked, not removed, so the offsets (and lines) stay those of the file.
    const css = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
    for (const m of css.matchAll(CSS_LOAD)) add(`load from ${m[1]!.toLowerCase()}`, m.index);
  } else if (CANDIDATE.test(source)) {
    const { program, errors } = parseSync(file, source);
    if (errors.length > 0) throw new Error(`${file} does not parse: ${errors[0]!.message}`);
    const visit = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(visit);
      else if (isNode(value)) {
        for (const use of usesOf(value)) add(use, value.start);
        Object.values(value).forEach(visit);
      }
    };
    visit(program);
  }
  return [...first].map(([use, line]) => ({ use, line }));
}
