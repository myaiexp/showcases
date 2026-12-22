// Finds ternaries whose two branches are the same code, so the condition decides nothing
import { parseSync, Visitor, type ESTree } from 'vite';

/**
 * Files without `? X : X` in their text have nothing to find, and skip the parser (nearly all of
 * the repo). Over-matching (inside a string, say) only costs a parse. A branch over 200
 * characters is not looked for.
 */
const CANDIDATE = /\?\s*\(*([^\s?.][\s\S]{0,199}?)\)*\s*:\s*\(*\1/;

const bare = (node: ESTree.Expression): ESTree.Expression => (node.type === 'ParenthesizedExpression' ? bare(node.expression) : node);

/**
 * The line of every `x ? a : a`. The branches are compared as written, so two that differ only in
 * spacing pass: inside a string or template the spacing is a real difference.
 */
export function sameBranches(file: string, src: string): number[] {
  if (file.endsWith('.css') || !CANDIDATE.test(src)) return [];
  const { program, errors } = parseSync(file, src);
  if (errors[0]) throw new Error(`cannot parse ${file}: ${errors[0].message}`);
  const text = (node: ESTree.Expression): string => src.slice(bare(node).start, bare(node).end);
  const lines: number[] = [];
  new Visitor({
    ConditionalExpression(node) {
      if (text(node.consequent) === text(node.alternate)) lines.push(src.slice(0, node.start).split('\n').length);
    },
  }).visit(program);
  return lines;
}
