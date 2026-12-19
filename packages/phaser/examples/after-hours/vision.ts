// Who sees what: cones, line of sight past wall segments, and the true visible polygon (tile units)
import { isSolid, type Grid } from './grid.ts';

export interface Pt {
  x: number;
  y: number;
}

export interface Seg {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

/** Something that looks: a guard's flashlight or a camera. Angles in radians, 0 = east, y down. */
export interface Watcher extends Pt {
  facing: number;
  /** Full width of the cone. */
  fov: number;
  range: number;
}

const TAU = Math.PI * 2;

/** `b - a` wrapped into (-π, π]. */
export function angleDiff(a: number, b: number): number {
  let d = (b - a) % TAU;
  if (d <= -Math.PI) d += TAU;
  else if (d > Math.PI) d -= TAU;
  return d;
}

/** Is `p` inside the watcher's cone: within range and within half the fov of the facing. */
export function inCone(w: Watcher, p: Pt): boolean {
  const dx = p.x - w.x;
  const dy = p.y - w.y;
  const d = Math.hypot(dx, dy);
  if (d > w.range) return false;
  if (d < 1e-6) return true;
  return Math.abs(angleDiff(w.facing, Math.atan2(dy, dx))) <= w.fov / 2;
}

/** Distance along the ray (ox, oy) + t (dx, dy), t in [0, ∞), to the segment, or Infinity. */
function rayToSeg(ox: number, oy: number, dx: number, dy: number, s: Seg): number {
  const ex = s.bx - s.ax;
  const ey = s.by - s.ay;
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-12) return Infinity;
  const t = ((s.ax - ox) * ey - (s.ay - oy) * ex) / den;
  const u = ((s.ax - ox) * dy - (s.ay - oy) * dx) / den;
  return t >= 0 && u >= 0 && u <= 1 ? t : Infinity;
}

/** True when no wall segment lies between a and b (touching a wall's corner blocks). */
export function lineOfSight(a: Pt, b: Pt, walls: readonly Seg[]): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  for (const s of walls) {
    const t = rayToSeg(a.x, a.y, dx, dy, s);
    if (t < 1) return false;
  }
  return true;
}

/** The rule: inside the cone AND nothing in the way. */
export function sees(w: Watcher, p: Pt, walls: readonly Seg[]): boolean {
  return inCone(w, p) && lineOfSight(w, p, walls);
}

/** Wall faces between solid and open tiles, collinear runs merged: the segments sight is cast against. */
export function wallSegments(g: Grid): Seg[] {
  const out: Seg[] = [];
  const open = (x: number, y: number): boolean => !isSolid(g, x, y);
  const solid = (x: number, y: number): boolean => g.solid[y * g.w + x] === true;
  // Horizontal faces on grid line y (between rows y - 1 and y).
  for (let y = 0; y <= g.h; y++) {
    let from = -1;
    for (let x = 0; x <= g.w; x++) {
      const above = y > 0 && x < g.w && solid(x, y - 1);
      const below = y < g.h && x < g.w && solid(x, y);
      const face = x < g.w && ((above && open(x, y)) || (below && open(x, y - 1)));
      if (face && from < 0) from = x;
      if (!face && from >= 0) {
        out.push({ ax: from, ay: y, bx: x, by: y });
        from = -1;
      }
    }
  }
  for (let x = 0; x <= g.w; x++) {
    let from = -1;
    for (let y = 0; y <= g.h; y++) {
      const left = x > 0 && y < g.h && solid(x - 1, y);
      const right = x < g.w && y < g.h && solid(x, y);
      const face = y < g.h && ((left && open(x, y)) || (right && open(x - 1, y)));
      if (face && from < 0) from = y;
      if (!face && from >= 0) {
        out.push({ ax: x, ay: from, bx: x, by: y });
        from = -1;
      }
    }
  }
  return out;
}

function castRay(o: Pt, angle: number, walls: readonly Seg[], range: number): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = range;
  for (const s of walls) {
    const t = rayToSeg(o.x, o.y, dx, dy, s);
    if (t < best) best = t;
  }
  return best;
}

/**
 * The area `origin` can see within `range`: the points where rays hit a wall (or run out), in
 * angle order. Rays go through every wall corner in reach (a hair to each side) and at an even
 * spread, so a corner's shadow edge is exact. With `cone`, only that wedge (the origin is the
 * first point); without, the full circle. Everything `sees` accepts lies inside it.
 */
export function visibilityPolygon(
  origin: Pt,
  walls: readonly Seg[],
  range: number,
  cone?: { facing: number; fov: number },
  arcStep = 0.07,
): Pt[] {
  const start = cone ? cone.facing - cone.fov / 2 : 0;
  const span = cone ? cone.fov : TAU;
  const near = walls.filter((s) => {
    const dx = Math.max(Math.min(s.ax, s.bx) - origin.x, 0, origin.x - Math.max(s.ax, s.bx));
    const dy = Math.max(Math.min(s.ay, s.by) - origin.y, 0, origin.y - Math.max(s.ay, s.by));
    return dx * dx + dy * dy <= range * range;
  });
  const rel: number[] = [];
  const add = (a: number): void => {
    let r = (a - start) % TAU;
    if (r < 0) r += TAU;
    if (r <= span + 1e-9) rel.push(r);
  };
  const steps = Math.max(2, Math.ceil(span / arcStep));
  for (let i = 0; i <= steps; i++) rel.push((span * i) / steps);
  for (const s of near) {
    for (const [px, py] of [
      [s.ax, s.ay],
      [s.bx, s.by],
    ] as const) {
      const a = Math.atan2(py - origin.y, px - origin.x);
      add(a - 1e-4);
      add(a);
      add(a + 1e-4);
    }
  }
  rel.sort((p, q) => p - q);
  const pts: Pt[] = cone ? [{ x: origin.x, y: origin.y }] : [];
  for (const r of rel) {
    const a = start + r;
    const d = castRay(origin, a, near, range);
    pts.push({ x: origin.x + Math.cos(a) * d, y: origin.y + Math.sin(a) * d });
  }
  return pts;
}
