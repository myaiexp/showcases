// Finds comma expressions that pack two or more state changes into one expression
import { parseSync, Visitor, type ESTree } from 'vite';

/**
 * Files without a write right after a comma have nothing to find, and skip the parser (most of
 * the repo): of two writes in one comma expression, the second always follows a comma. Over-matching
 * (`let a = 1, b = 2`) only costs a parse.
 */
const CANDIDATE =
  /,\s*\(*\s*(?:\+\+|--|[[{][^\]}]*[\]}]\s*=(?![=>])|[\w$.!]+(?:\[[^\]]*\][\w$.!]*)*\s*(?:\+\+|--|(?:[-+*/%&|^]|\*\*|<<|>>>?|&&|\|\||\?\?)?=(?![=>])))/;

/** The expressions a comma expression runs, with nested comma expressions opened up. */
function parts(node: ESTree.Expression): ESTree.Expression[] {
  if (node.type === 'ParenthesizedExpression') return parts(node.expression);
  return node.type === 'SequenceExpression' ? node.expressions.flatMap(parts) : [node];
}

/**
 * The line of every comma expression with two or more assignments or `++`/`--`. One write followed
 * by a call, `(v) => ((size = v), draw())`, is allowed, and so is a `for` header, which has no
 * other way to step two variables. CSS has no expressions, so a .css file never has any.
 */
export function packedWrites(file: string, src: string): number[] {
  if (file.endsWith('.css') || !CANDIDATE.test(src)) return [];
  const { program, errors } = parseSync(file, src);
  if (errors[0]) throw new Error(`cannot parse ${file}: ${errors[0].message}`);
  const allowed = new Set<ESTree.Node>();
  const lines: number[] = [];
  new Visitor({
    ForStatement({ init, update }) {
      for (const header of [init, update]) if (header) allowed.add(header);
    },
    SequenceExpression(node) {
      if (allowed.has(node)) return;
      for (const inner of node.expressions) {
        const bare = inner.type === 'ParenthesizedExpression' ? inner.expression : inner;
        if (bare.type === 'SequenceExpression') allowed.add(bare); // counted as part of this one
      }
      const writes = parts(node).filter((p) => p.type === 'AssignmentExpression' || p.type === 'UpdateExpression');
      if (writes.length >= 2) lines.push(src.slice(0, node.start).split('\n').length);
    },
  }).visit(program);
  return lines;
}
