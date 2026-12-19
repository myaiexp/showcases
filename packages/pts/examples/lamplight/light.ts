// Light as geometry: a lamp's visibility polygon, which artworks it sees, and the lit/shadow areas
import { Group, Line, Path, Polygon, Pt } from 'pts';
import type { Artwork, Scene } from './scene.ts';

/** Rays are cast this far (radians) either side of every vertex, so light slips past corners. */
const EPS = 1e-4;
const RING = 24;

type Seg = readonly Group[];

/** Cheap side test: only a segment whose ends straddle the ray's line can be hit by it. */
function straddles(o: Pt, dx: number, dy: number, s: Group): boolean {
  const c0 = dx * (s[0]!.y - o.y) - dy * (s[0]!.x - o.x);
  const c1 = dx * (s[1]!.y - o.y) - dy * (s[1]!.x - o.x);
  return !((c0 > 0 && c1 > 0) || (c0 < 0 && c1 < 0));
}

/** The nearest wall point in front of `o` along angle `a`, or undefined when nothing is hit. */
export function castRay(o: Pt, a: number, segments: Seg): Pt | undefined {
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const ray = Group.fromArray([o, new Pt(o.x + dx, o.y + dy)]);
  let best: Pt | undefined;
  let bestT = Infinity;
  for (const s of segments) {
    if (!straddles(o, dx, dy, s)) continue;
    // intersectLineWithRay2D clips to the segment but not to the ray's direction: drop hits behind the lamp.
    const hit = Line.intersectLineWithRay2D(s, ray);
    if (!hit) continue;
    const t = (hit.x - o.x) * dx + (hit.y - o.y) * dy;
    if (t > 1e-6 && t < bestT) {
      bestT = t;
      best = hit;
    }
  }
  return best;
}

/** What a lamp at `o` lights: rays at each vertex angle (+-EPS) and a coarse ring, hits sorted by angle. */
export function visibility(o: Pt, segments: Seg): Group {
  const angles: number[] = [];
  const seen = new Set<string>();
  for (const s of segments) {
    for (const p of [s[0]!, s[1]!]) {
      const key = `${Math.round(p.x * 8)},${Math.round(p.y * 8)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const a = Math.atan2(p.y - o.y, p.x - o.x);
      angles.push(a - EPS, a + EPS);
    }
  }
  for (let i = 0; i < RING; i++) angles.push(-Math.PI + ((i + 0.5) / RING) * Math.PI * 2);

  const hits: { a: number; p: Pt }[] = [];
  for (const a of angles) {
    const p = castRay(o, a, segments);
    if (p) hits.push({ a: Math.atan2(Math.sin(a), Math.cos(a)), p });
  }
  hits.sort((u, v) => u.a - v.a);
  return Group.fromArray(hits.map((h) => h.p));
}

/** True when the straight line from the lamp to the artwork's eye point crosses no wall. */
export function sees(lamp: Pt, art: Artwork, segments: Seg): boolean {
  const sight = Group.fromArray([lamp, art.eye]);
  return !segments.some((s) => Line.intersectLine2D(s, sight) !== undefined);
}

/** Indices of the lamps that see each artwork. */
export function litBy(scene: Scene, lamps: readonly Pt[]): number[][] {
  return scene.art.map((art) => lamps.flatMap((l, i) => (sees(l, art, scene.segments) ? [i] : [])));
}

const orient = (ring: ArrayLike<Pt>): number => {
  let s = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!;
    const b = ring[(i + 1) % ring.length]!;
    s += a.x * b.y - b.x * a.y;
  }
  return s >= 0 ? 1 : -1;
};

/** Area of a Path result: each ring's Polygon.area, holes (opposite orientation to the first ring) subtracted. */
export function ringsArea(rings: readonly Group[]): number {
  if (!rings.length) return 0;
  const ref = orient(rings[0]!);
  return rings.reduce((sum, r) => (r.length < 3 ? sum : sum + Polygon.area(r) * (orient(r) === ref ? 1 : -1)), 0);
}

export interface Coverage {
  shadow: Group[];
  shadowArea: number;
  floorArea: number;
  /** Lit share of the walkable floor, 0..1. */
  lit: number;
}

/** The floor (room minus walls and plinths) minus the union of the lit polygons is the shadow. */
export function coverage(floorRings: Group[], polygons: readonly Group[]): Coverage {
  const floorArea = ringsArea(floorRings);
  const lit = polygons.filter((p) => p.length >= 3);
  const union = lit.length ? Path.unite(lit) : [];
  const shadow = union.length ? Path.minusFront([floorRings, union]) : floorRings;
  const shadowArea = ringsArea(shadow);
  return { shadow, shadowArea, floorArea, lit: floorArea > 0 ? Math.max(0, Math.min(1, 1 - shadowArea / floorArea)) : 0 };
}

export const floorRings = (scene: Scene): Group[] => Path.minusFront([scene.floor, ...scene.obstacles]);
