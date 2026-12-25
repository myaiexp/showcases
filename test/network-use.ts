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
const HTML_LOAD = new RegExp(String.raw`<(?:[a-z][^<>]*\s(?:src|srcset|poster)|link\s(?:[^<>]*\s)?href)\s*=\s*["']?(?:https?:)?\/\/${HOST}`, 'gi');
const CSS_LOAD = new RegExp(String.raw`(?:(?<![\w$.-])url\(|@import)\s*["']?(?:https?:)?\/\/${HOST}`, 'gi');

/**
 * Names set aside by RFC 2606 and 6761, which docs use as placeholders and nobody can own, and
 * www.w3.org, whose URLs name XML namespaces. Loading from one is still reported as a load.
 */
const isPlaceholder = (host: string): boolean =>
  /(?:^|\.)(?:example\.(?:com|net|org)|example|test|invalid|localhost)$/.test(host) || host === 'www.w3.org';

/** What HTML, CSS or plain text loads or names, each with its offset. */
function usesInText(text: string): [use: string, offset: number][] {
  const loads = [HTML_LOAD, CSS_LOAD].flatMap((pattern) => [...text.matchAll(pattern)]);
  return [
    ...loads.map((m): [string, number] => [`load from ${m[1]!.toLowerCase()}`, m.index]),
    ...[...text.matchAll(ADDRESS)].map((m): [string, number] => [m[1]!.toLowerCase(), m.index]).filter(([host]) => !isPlaceholder(host)),
  ];
}

/** `text` with every match blanked, not removed, so the offsets (and lines) stay those of the file. */
const blank = (text: string, pattern: RegExp): string => text.replace(pattern, (m) => m.replace(/[^\n]/g, ' '));
const CSS_COMMENT = /\/\*[\s\S]*?\*\//g;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const STYLE = /<style\b[\s\S]*?<\/style\s*>/gi;
/** A script that runs. An import map, or other data in a script element, is read as text instead. */
const SCRIPT =
  /(<script(?![^>]*\stype\s*=\s*["']?(?!["'\s>]|module\b|text\/javascript\b))(?:\s[^>]*)?>)([\s\S]*?)(<\/script\s*>)/gi;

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
    case 'TemplateElement':
      return usesInText(textOf(node) ?? '').map(([use]) => use);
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
 * Every network use in one .ts, .tsx, .css or .html file, each reported once, on its first line.
 * Code is parsed, a page's inline scripts too, so a comment or sample code inside a string is not
 * taken for a call. An address that is put together at run time (`'https://' + host`) is not seen.
 */
export function networkUses(file: string, source: string): NetworkUse[] {
  const first = new Map<string, number>();
  const addAtLine = (use: string, line: number): void => {
    if (!first.has(use)) first.set(use, line);
  };
  const lineAt = (offset: number): number => source.slice(0, offset).split('\n').length;
  const add = (use: string, offset: number): void => addAtLine(use, lineAt(offset));

  if (file.endsWith('.css')) {
    for (const m of blank(source, CSS_COMMENT).matchAll(CSS_LOAD)) add(`load from ${m[1]!.toLowerCase()}`, m.index);
  } else if (file.endsWith('.html')) {
    const page = blank(source, HTML_COMMENT).replace(STYLE, (style) => blank(style, CSS_COMMENT));
    for (const { 1: open, 2: code, index } of page.matchAll(SCRIPT)) {
      const line = lineAt(index + open!.length);
      for (const inner of networkUses(`${file}.ts`, code!)) addAtLine(inner.use, line + inner.line - 1);
    }
    const markup = page.replace(SCRIPT, (_script, open: string, code: string, close: string) => open + blank(code, /[^]+/) + close);
    for (const [use, offset] of usesInText(markup)) add(use, offset);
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
  return [...first].map(([use, line]) => ({ use, line })).sort((a, b) => a.line - b.line);
}
