// The four flat shapes a mobile hangs, outlined from the string's knot (no DOM)
import { Create, Curve, Group, Polygon } from 'pts';

export type ShapeKind = 'disc' | 'moon' | 'drop' | 'petal';

/** Outline height at size 1, so a shape's centre sits `height / 2` below its knot. */
export const SHAPE_HEIGHT: Record<ShapeKind, number> = { disc: 2, moon: 1.15, drop: 2.35, petal: 2.5 };

const ORIGIN: [number, number] = [0, 0];

/**
 * A symmetric outline from a half profile (tip first, running down the right side). A rounded
 * bottom is one smooth curve; a pointed one is two curves meeting at the bottom.
 */
function mirrored(side: [number, number][], bottom: [number, number], pointed: boolean): Group {
  const right: number[][] = [[0, 0], ...side, bottom];
  const left = [...side].reverse().map(([x, y]) => [-x, y]);
  if (!pointed) return Curve.cardinal([...right, ...left, [0, 0]], 8, 0.5);
  const down = Curve.cardinal(right, 8, 0.5);
  const up = Curve.cardinal([bottom, ...left, [0, 0]], 8, 0.5);
  return Group.fromPtArray([...down, ...up]);
}

/** Built once in hang space: the knot at (0, 0), the shape hanging down +y. */
const outlines: Record<ShapeKind, Group> = {
  disc: Polygon.fromCenter([0, 1], 1, 34),
  // Half of a ring of radialPts (from angle 0 to pi): a flat edge on top, the arc below.
  moon: Group.fromPtArray(Create.radialPts(ORIGIN, 1.15, 24, 0).slice(0, 13)),
  drop: mirrored([[0.2, 0.5], [0.64, 1.1], [0.8, 1.7]], [0, 2.35], false),
  // Pointed at both ends, where the drop is round at the bottom.
  petal: mirrored([[0.3, 0.6], [0.48, 1.3], [0.28, 2.0]], [0, 2.5], true),
};

/**
 * A shape of `size` hung from `knot`, turned to follow the string. `angle` is the string's heading
 * from its rod (π/2 when it hangs straight down).
 */
export function placeShape(kind: ShapeKind, knot: ArrayLike<number>, angle: number, size: number): Group {
  return outlines[kind].clone().scale(size, ORIGIN).rotate2D(angle - Math.PI / 2, ORIGIN).add(knot[0]!, knot[1]!);
}
