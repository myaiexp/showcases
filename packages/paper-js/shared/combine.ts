// Booleans that try again when Paper.js loses the result
import type paper from 'paper';

export type BooleanOp = 'unite' | 'subtract' | 'intersect' | 'exclude' | 'divide';

/**
 * `a[op](b)`, not in the scene. The operands stay as they were.
 *
 * For a rare pair of overlapping curved shapes Paper.js 0.17 returns an empty path from every operation,
 * `unite` included. With one operand drawn the other way round it comes out right, so an empty result is
 * tried again like that; shapes with nothing to return come back empty from both.
 */
export function combine(op: BooleanOp, a: paper.PathItem, b: paper.PathItem): paper.PathItem {
  const result = a[op](b, { insert: false });
  if (!result.isEmpty()) return result;
  const turned = b.clone({ insert: false });
  turned.reverse();
  return a[op](turned, { insert: false });
}
