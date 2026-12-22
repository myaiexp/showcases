// Finds ternary chains that look a string up in a table: m === 'a' ? 1 : m === 'b' ? 2 : m === 'c' ? 3 : 4
import { parseSync, Visitor, type ESTree } from 'vite';

/** This many comparisons of one value make a table; two still read as an if and an else if. */
const TABLE = 3;

/** A comparison with a string, in the text. Fewer than TABLE of them in a file, and it skips the parser. */
const COMPARISON = /==\s*\(*['"`]|['"`]\)*\s*==/g;

const bare = (node: ESTree.Expression): ESTree.Expression => (node.type === 'ParenthesizedExpression' ? bare(node.expression) : node);

const isString = (node: ESTree.Expression): boolean =>
  (node.type === 'Literal' && typeof node.value === 'string') || (node.type === 'TemplateLiteral' && node.expressions.length === 0);

/** The value a test compares with a string, as written; `m === 'a' || m === 'b'` compares m. */
function compared(src: string, test: ESTree.Expression): string | undefined {
  const node = bare(test);
  if (node.type === 'LogicalExpression' && node.operator === '||') {
    const left = compared(src, node.left);
    return left === compared(src, node.right) ? left : undefined;
  }
  if (node.type !== 'BinaryExpression' || !/^===?$/.test(node.operator) || node.left.type === 'PrivateIdentifier') return undefined;
  const [left, right] = [bare(node.left), bare(node.right)];
  if (isString(right)) return src.slice(left.start, left.end);
  return isString(left) ? src.slice(right.start, right.end) : undefined;
}

/**
 * The line of every chain that compares one value with TABLE or more strings. Its last case is
 * whatever the final else catches, so a case added to the type falls through in silence. A Record
 * keyed by the type, or a switch where the cases narrow a union, makes the compiler ask for it.
 */
export function ternaryTables(file: string, src: string): number[] {
  if (file.endsWith('.css') || (src.match(COMPARISON)?.length ?? 0) < TABLE) return [];
  const { program, errors } = parseSync(file, src);
  if (errors[0]) throw new Error(`cannot parse ${file}: ${errors[0].message}`);
  const lines: number[] = [];
  const links = new Set<ESTree.Expression>();
  new Visitor({
    ConditionalExpression(node) {
      if (links.has(node)) return;
      const counts = new Map<string, number>();
      for (let link: ESTree.Expression = node; link.type === 'ConditionalExpression'; link = bare(link.alternate)) {
        links.add(link);
        const value = compared(src, link.test);
        if (value !== undefined) counts.set(value, (counts.get(value) ?? 0) + 1);
      }
      if (Math.max(...counts.values()) >= TABLE) lines.push(src.slice(0, node.start).split('\n').length);
    },
  }).visit(program);
  return lines;
}
