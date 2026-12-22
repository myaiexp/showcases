// Comment stripping and literal blanking for tests that scan example source as text
import { parseSync, Visitor, type ESTree } from 'vite';

/**
 * Parsed, not scanned by hand: only a parser can tell a regex from a division, and a quote
 * inside /'/ would otherwise open a string. Source that doesn't parse throws, so a guard
 * never passes a file it could not read.
 */
function parse(src: string): ReturnType<typeof parseSync> {
  const result = parseSync('source.ts', src);
  const error = result.errors[0];
  if (error) throw new Error(`cannot parse the source to scan: ${error.message}`);
  return result;
}

/** Removes // and /* *\/ comments from TypeScript, leaving string, template and regex literals intact. */
export function stripComments(src: string): string {
  let out = '';
  let at = 0;
  for (const { start, end } of parse(src).comments) {
    out += src.slice(at, start);
    at = end;
  }
  return out + src.slice(at);
}

/**
 * `src` with its string, regex and template text replaced by spaces, for matching brackets.
 * The length is unchanged, so an offset into the result is an offset into `src`.
 */
export function blankLiterals(src: string): string {
  const spans: [number, number][] = [];
  new Visitor({
    Literal(node: ESTree.Node) {
      if (/['"/]/.test(src[node.start]!)) spans.push([node.start, node.end]);
    },
    TemplateElement(node: ESTree.Node) {
      spans.push([node.start, node.end]);
    },
  }).visit(parse(src).program);
  let out = '';
  let at = 0;
  for (const [start, end] of spans.sort((a, b) => a[0] - b[0])) {
    out += src.slice(at, start) + ' '.repeat(end - start);
    at = end;
  }
  return out + src.slice(at);
}

/** Removes comments from C or GLSL, leaving string and character literals intact. */
export function stripCComments(src: string): string {
  return src.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\*[\s\S]*?\*\/|\/\/.*/g, (m) => (m.startsWith('/') ? '' : m));
}
