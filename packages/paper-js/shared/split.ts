// Splits an item along a shape with booleans, trying again when Paper.js loses the result
import paper from 'paper';

/** Net area of a Path or CompoundPath (both have `area`; PathItem's typings omit it). */
export const areaOf = (item: paper.PathItem): number => Math.abs((item as paper.Path).area);

/** How far the two parts' areas may miss the item's, as a share of it. A good split misses by rounding only. */
const TOLERANCE = 1e-4;

/**
 * The parts of `item` inside and outside `shape`, neither one in the scene, or null when Paper.js finds none.
 *
 * About one curved cut in a thousand makes Paper.js 0.17 return an empty path for both parts, though they must
 * add up to the item. The same shape drawn the other way round comes out right.
 */
export function split(item: paper.PathItem, shape: paper.PathItem): { inside: paper.PathItem; outside: paper.PathItem } | null {
  const whole = areaOf(item);
  for (const reversed of [false, true]) {
    const knife = shape.clone({ insert: false });
    if (reversed) knife.reverse();
    const inside = item.intersect(knife, { insert: false });
    const outside = item.subtract(knife, { insert: false });
    if (Math.abs(areaOf(inside) + areaOf(outside) - whole) <= whole * TOLERANCE) return { inside, outside };
  }
  return null;
}
