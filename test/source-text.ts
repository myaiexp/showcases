// Comment stripping, literal blanking and call arguments for tests that scan example source as text
import { parseSync, Visitor, type ESTree } from 'vite';

/** The latest parse: a guard asks several questions of one file in a row. */
let last: { src: string; result: ReturnType<typeof parseSync> } | undefined;

/**
 * Parsed, not scanned by hand: only a parser can tell a regex from a division, and a quote
 * inside /'/ would otherwise open a string. Source that doesn't parse throws, so a guard
 * never passes a file it could not read.
 */
function parse(src: string): ReturnType<typeof parseSync> {
  if (last?.src === src) return last.result;
  const result = parseSync('source.ts', src);
  const error = result.errors[0];
  if (error) throw new Error(`cannot parse the source to scan: ${error.message}`);
  last = { src, result };
  return result;
}

/** `src` with each [start, end, text] span replaced by its text. Spans must not overlap. */
function replaceSpans(src: string, spans: [number, number, string][]): string {
  let out = '';
  let at = 0;
  for (const [start, end, text] of spans.sort((a, b) => a[0] - b[0])) {
    out += src.slice(at, start) + text;
    at = end;
  }
  return out + src.slice(at);
}

/** Removes // and /* *\/ comments from TypeScript, leaving string, template and regex literals intact. */
export function stripComments(src: string): string {
  return replaceSpans(src, parse(src).comments.map(({ start, end }) => [start, end, '']));
}

/**
 * `src` with its string, regex and template text replaced by spaces, for matching brackets.
 * The length is unchanged, so an offset into the result is an offset into `src`.
 */
export function blankLiterals(src: string): string {
  const spans: [number, number, string][] = [];
  const blank = ({ start, end }: ESTree.Node): void => void spans.push([start, end, ' '.repeat(end - start)]);
  new Visitor({
    Literal(node: ESTree.Node) {
      if (/['"/]/.test(src[node.start]!)) blank(node);
    },
    TemplateElement: blank,
  }).visit(parse(src).program);
  return replaceSpans(src, spans);
}

/**
 * `src` with every string emptied to '', so that a caption such as 'fetch(url)' is not taken for a
 * call. A template keeps the code in its ${}, which runs, and only loses its text; one without any
 * becomes '' too. The result still parses.
 */
export function emptyStrings(src: string): string {
  const spans: [number, number, string][] = [];
  const tagged = new Set<number>();
  new Visitor({
    Literal(node: ESTree.Node) {
      if (/['"]/.test(src[node.start]!)) spans.push([node.start, node.end, "''"]);
    },
    TaggedTemplateExpression(node: ESTree.TaggedTemplateExpression) {
      tagged.add(node.quasi.start);
    },
    // In TypeScript source an element's span takes in its delimiters: `text${, }text${ or }text`.
    TemplateElement({ start, end }: ESTree.Node) {
      const open = src[start]!;
      const close = src.startsWith('${', end - 2) ? '${' : '`';
      spans.push([start, end, open === '`' && close === '`' && !tagged.has(start) ? "''" : open + close]);
    },
  }).visit(parse(src).program);
  return replaceSpans(src, spans);
}

export interface Call {
  /** The source between the call's parentheses. */
  args: string;
  /** How many arguments that is. */
  count: number;
  /** Where the called name (or its `new`) starts in the scanned source. */
  index: number;
}

/**
 * Every call of `name` in source order. `name` is matched literally against the end of what is
 * called: 'load' finds load() and x.load(), '.load' only the second, 'Blockly.inject' the member
 * call. Constructors are found by 'new Name' only. Declarations and text in strings are no calls.
 */
export function callArgs(code: string, name: string): Call[] {
  const constructed = /^new\s+/.exec(name)?.[0];
  const called = name.slice(constructed?.length ?? 0);
  const parts = called.split('.').map((part) => part.replace(/\$/g, '\\$&'));
  const ending = new RegExp(`${called.startsWith('.') ? '' : '(?<![\\w$])'}${parts.join('\\s*\\.\\s*')}$`);
  const calls: Call[] = [];
  const visit = (node: ESTree.CallExpression | ESTree.NewExpression): void => {
    const { callee, typeArguments } = node;
    const match = ending.exec(code.slice(callee.start, callee.end));
    if (!match) return;
    const open = code.indexOf('(', typeArguments?.end ?? callee.end);
    // `new Name` may leave its parentheses out.
    const args = open === -1 || open >= node.end ? '' : code.slice(open + 1, node.end - 1);
    calls.push({ args, count: node.arguments.length, index: constructed ? node.start : callee.start + match.index });
  };
  new Visitor(constructed ? { NewExpression: visit } : { CallExpression: visit }).visit(parse(code).program);
  return calls.sort((a, b) => a.index - b.index);
}

/** Removes comments from C or GLSL, leaving string and character literals intact. */
export function stripCComments(src: string): string {
  return src.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\/|\/\/.*/g, (m) => (m.startsWith('/') ? '' : m));
}

/** Removes comments from CSS, leaving quoted strings intact. */
export function stripCssComments(src: string): string {
  return src.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\//g, (m) => (m.startsWith('/') ? '' : m));
}
