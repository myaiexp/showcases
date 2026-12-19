// Kaleidoscope geometry: the mirror wedge, its clip and its 2m images (DOM-free)
import { Group, Path, Pt } from 'pts';

/** Radius of the object cell in model units; the view scales this to the screen. */
export const R = 200;

export interface Wedge {
  /** Mirror count m: the wedge spans PI / m, and the view repeats it 2m times. */
  m: number;
  theta: number;
  a0: number;
  c: Pt;
  /** Unit vectors along the two mirror edges. */
  u0: Pt;
  u1: Pt;
  /** The first edge as a line (two Pts): the reflection axis. */
  axis: Group;
  /** The wedge as a triangle reaching past the cell, for Path.intersect. */
  outline: Group;
}

export function makeWedge(m: number, a0 = -Math.PI / 2 - Math.PI / m / 2, c = new Pt(0, 0)): Wedge {
  const theta = Math.PI / m;
  const u0 = new Pt(Math.cos(a0), Math.sin(a0));
  const u1 = new Pt(Math.cos(a0 + theta), Math.sin(a0 + theta));
  // the far side of the triangle must clear the cell, so reach past R / cos(theta / 2)
  const L = (R * 1.25) / Math.cos(theta / 2);
  const outline = Group.fromPtArray([c.clone(), c.$add(u0.$multiply(L)), c.$add(u1.$multiply(L))]);
  return { m, theta, a0, c, u0, u1, axis: Group.fromPtArray([c.clone(), c.$add(u0)]), outline };
}

export type Side = 'inside' | 'straddle' | 'outside';

/** Signed distances to the two edge lines, both positive inside the wedge. */
function edgeDistances(w: Wedge, x: number, y: number): [number, number] {
  const dx = x - w.c.x;
  const dy = y - w.c.y;
  return [w.u0.x * dy - w.u0.y * dx, dx * w.u1.y - dy * w.u1.x];
}

/** Whether a piece's bounding circle lies in the wedge, across an edge, or clear of it. */
export function classify(w: Wedge, x: number, y: number, r: number): Side {
  const [d0, d1] = edgeDistances(w, x, y);
  if (d0 < -r || d1 < -r) return 'outside';
  return d0 > r && d1 > r ? 'inside' : 'straddle';
}

export function inWedge(w: Wedge, p: Pt): boolean {
  const [d0, d1] = edgeDistances(w, p.x, p.y);
  return d0 >= 0 && d1 >= 0;
}

/** Drops points that sit on top of their neighbour (Path.intersect can repeat a vertex). */
function clean(ring: Group, eps = 0.02): Group {
  const out = new Group();
  for (const p of ring) {
    const last = out[out.length - 1];
    if (!last || Math.abs(p.x - last.x) > eps || Math.abs(p.y - last.y) > eps) out.push(new Pt(p.x, p.y));
  }
  const first = out[0];
  while (first && out.length > 1 && Math.abs(first.x - out[out.length - 1]!.x) <= eps && Math.abs(first.y - out[out.length - 1]!.y) <= eps) out.pop();
  return out;
}

/** The part of a convex piece inside the wedge: `Path.intersect` gives rings, usually one. */
export function clipToWedge(w: Wedge, piece: Group): Group[] {
  const out: Group[] = [];
  for (const ring of Path.intersect([piece, w.outline])) {
    const r = clean(ring);
    if (r.length >= 3) out.push(r);
  }
  return out;
}

/**
 * The 2m images of a group: the wedge's copy rotated by 2k theta for k < m, and its reflection in
 * the first edge rotated the same way. Rotation and reflection are anchored on the wedge apex
 * explicitly, because Group.rotate2D's default anchor is the group's own first point.
 */
export function mirrorGroup(w: Wedge, g: Group): Group[] {
  const flipped = g.clone().reflect2D(w.axis);
  const out: Group[] = [];
  for (let k = 0; k < w.m; k++) {
    const a = 2 * k * w.theta;
    out.push(k === 0 ? g.clone() : g.clone().rotate2D(a, w.c));
    out.push(k === 0 ? flipped.clone() : flipped.clone().rotate2D(a, w.c));
  }
  return out;
}

/** A point's 2m images, in the same order as `mirrorGroup`. */
export function mirrorPoint(w: Wedge, p: Pt): Pt[] {
  return mirrorGroup(w, Group.fromPtArray([p.clone()])).map((g) => g[0]!);
}

/** Which of the 2m wedge slots (0 starting at the wedge's first edge, turning on) a point is in. */
export function slotOf(w: Wedge, p: Pt): number {
  const a = Math.atan2(p.y - w.c.y, p.x - w.c.x) - w.a0;
  const n = 2 * w.m;
  const k = Math.floor(a / w.theta);
  return ((k % n) + n) % n;
}

/** A polygon shrunk about its mean, for the brighter core of a glass piece. */
export function shrink(g: Group, k: number): Group {
  let cx = 0;
  let cy = 0;
  for (const p of g) {
    cx += p.x;
    cy += p.y;
  }
  cx /= g.length;
  cy /= g.length;
  return Group.fromPtArray(g.map((p) => new Pt(cx + (p.x - cx) * k, cy + (p.y - cy) * k)));
}
