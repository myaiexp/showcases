// Cable geometry: a rope hanging between two jacks, swaying a little, and distance to it for taps
export interface Pt {
  x: number;
  y: number;
}

const SEGMENTS = 22;

/** Control point of the quadratic: the cable hangs about `sag` below its chord, with a slow sway keyed by `seed`. */
function control(a: Pt, b: Pt, time: number, seed: number, floor: number): Pt {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const hang = (a.y + b.y) / 2 + (26 + len * 0.22) * 2 + Math.sin(time * 0.9 + seed * 1.7) * 4;
  return { x: (a.x + b.x) / 2 + Math.sin(time * 1.1 + seed) * 4, y: Math.min(hang, deepest(a.y, b.y, floor)) };
}

/**
 * The lowest control y whose quadratic between plugs at heights `p0` and `p2` never dips below
 * `floor`. The curve's lowest point is (p0·p2 − c²) / (p0 − 2c + p2); setting it to `floor` and
 * solving for c gives floor + √((floor − p0)(floor − p2)). A plug below the floor hangs straight.
 */
export function deepest(p0: number, p2: number, floor: number): number {
  if (!Number.isFinite(floor)) return Infinity;
  if (floor <= Math.max(p0, p2)) return Math.max(p0, p2);
  return floor + Math.sqrt((floor - p0) * (floor - p2));
}

/** The point at `t` (0..1) along the cable; `floor` caps how low it may hang (the rack's bottom edge). */
export function cableAt(a: Pt, b: Pt, time: number, seed: number, t: number, floor = Infinity): Pt {
  const c = control(a, b, time, seed, floor);
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

/** Sample points along the cable, ends included. */
export function cablePoints(a: Pt, b: Pt, time: number, seed: number, floor = Infinity): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= SEGMENTS; i++) pts.push(cableAt(a, b, time, seed, i / SEGMENTS, floor));
  return pts;
}

/** Shortest distance from `p` to the cable's polyline. */
export function distanceToCable(a: Pt, b: Pt, time: number, seed: number, p: Pt): number {
  const pts = cablePoints(a, b, time, seed);
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const s = pts[i - 1]!;
    const e = pts[i]!;
    const dx = e.x - s.x;
    const dy = e.y - s.y;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.min(1, Math.max(0, ((p.x - s.x) * dx + (p.y - s.y) * dy) / l2));
    best = Math.min(best, Math.hypot(p.x - (s.x + t * dx), p.y - (s.y + t * dy)));
  }
  return best;
}
