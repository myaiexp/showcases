// Pottery wheel: the vase profile as pure geometry (handles -> smooth curve -> lathe outline)

/** Handle heights from the foot to the lip, in scene units (the pot is 1.8 tall). */
export const HEIGHTS = [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9] as const;
export const FOOT_Y = HEIGHTS[0];
export const LIP_Y = HEIGHTS[HEIGHTS.length - 1]!;
export const MIN_R = 0.1;
export const MAX_R = 0.95;
/** Horizontal wall thickness, and how thick the pot's floor is. */
export const WALL = 0.075;
export const FLOOR = 0.14;

export type Radii = readonly number[];

export interface Form {
  name: string;
  radii: Radii;
}

/** Four stored profiles; the card steps through them and the reader can pick them. */
export const FORMS: readonly Form[] = [
  { name: 'Bud vase', radii: [0.3, 0.5, 0.36, 0.18, 0.15, 0.3] },
  { name: 'Jar', radii: [0.42, 0.7, 0.84, 0.76, 0.5, 0.4] },
  { name: 'Bowl', radii: [0.26, 0.44, 0.66, 0.82, 0.92, 0.95] },
  { name: 'Ewer', radii: [0.34, 0.62, 0.7, 0.36, 0.26, 0.5] },
];

export const clampRadius = (r: number): number => Math.min(MAX_R, Math.max(MIN_R, r));

/** Uniform Catmull-Rom through `v`, at `s` in [0, v.length - 1]; the ends repeat their neighbour. */
export function catmullRom(v: Radii, s: number): number {
  const last = v.length - 1;
  const i = Math.min(last - 1, Math.max(0, Math.floor(s)));
  const u = Math.min(1, Math.max(0, s - i));
  const at = (k: number): number => v[Math.min(last, Math.max(0, k))]!;
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const u2 = u * u;
  const u3 = u2 * u;
  const x =
    0.5 *
    (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
  return Math.max(0, x);
}

/** Height of curve parameter `s`: the handles are evenly spaced, so y is linear in s. */
export const heightAt = (s: number): number => FOOT_Y + (s * (LIP_Y - FOOT_Y)) / (HEIGHTS.length - 1);

/** The outer wall as `n` points from the foot up to the lip, x >= 0. */
export function resample(radii: Radii, n = 24): [number, number][] {
  const top = radii.length - 1;
  return Array.from({ length: n }, (_, i) => {
    const s = (i / (n - 1)) * top;
    return [catmullRom(radii, s), heightAt(s)] as [number, number];
  });
}

/** The inner face of the wall at outer radius `x`: never past the axis, never through the wall. */
export const inset = (x: number, wall = WALL): number => Math.min(Math.max(x - wall, 0.01), Math.max(x - 0.02, 0));

/**
 * The closed half outline for `lathe { points }`: the floor's underside from the axis, the outer
 * wall up to the lip, the lip, then the inner face back down to the floor and in to the axis, so
 * the pot is hollow at the top.
 */
export function outline(radii: Radii, n = 24, wall = WALL): [number, number][] {
  const outer = resample(radii, n);
  const floorY = FOOT_Y + FLOOR;
  const top = radii.length - 1;
  const sFloor = ((floorY - FOOT_Y) / (LIP_Y - FOOT_Y)) * top;
  const pts: [number, number][] = [[0, FOOT_Y], ...outer];
  for (let i = outer.length - 1; i >= 0; i--) {
    const [x, y] = outer[i]!;
    if (y > floorY + 0.03) pts.push([inset(x, wall), y]);
  }
  pts.push([inset(catmullRom(radii, sFloor), wall), floorY], [0, floorY]);
  return pts;
}

const num = (v: number): string => String(Math.round(v * 1000) / 1000 || 0);

/** The `points:` row of a lathe, `x y, x y, ...`. */
export function pointsRow(radii: Radii, n = 24, wall = WALL): string {
  return outline(radii, n, wall)
    .map(([x, y]) => `${num(x)} ${num(y)}`)
    .join(', ');
}

/** Linear blend of two profiles, for easing handles between forms. */
export const lerpRadii = (a: Radii, b: Radii, k: number): number[] => a.map((r, i) => r + (b[i]! - r) * k);

/** An SVG path of the profile's outer wall and its mirror, `u` px per unit, centred at (cx, cy). */
export function mirrorPath(radii: Radii, cx: number, cy: number, u: number): string {
  const pts = resample(radii, 32);
  const at = (sign: number): string =>
    pts.map(([x, y]) => `${(cx + sign * x * u).toFixed(1)} ${(cy - y * u).toFixed(1)}`).join(' L');
  return `M${at(1)} M${at(-1)}`;
}
