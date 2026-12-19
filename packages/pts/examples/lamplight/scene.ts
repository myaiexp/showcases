// The gallery plan: floor, walls, plinths, artworks and three layouts that scale to any aspect
import { Group, Polygon, Pt } from 'pts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Artwork {
  /** Frame ends along the wall. */
  a: Pt;
  b: Pt;
  /** The point a lamp has to see: just in front of the frame's centre. */
  eye: Pt;
  /** Unit normal pointing into the room. */
  normal: Pt;
}

export interface Scene {
  rect: Rect;
  floor: Group;
  /** Interior walls and plinths as closed polygons (the room's outer walls are the floor's edges). */
  obstacles: Group[];
  /** Every occluding segment: the four floor edges plus each obstacle edge. */
  segments: Group[];
  /** Obstacles that are plinths (drawn differently from walls). */
  plinths: number[];
  art: Artwork[];
  /** Wall thickness in px. */
  thickness: number;
  /** Where each lamp starts, as fractions of the room. */
  lampStarts: [number, number][];
}

export const LAYOUTS = 3;
const ROUND_SIDES = 16;

/** A tiny seeded generator, so layouts repeat without touching the page-wide Num.seed. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

/** Layout geometry is written for a landscape box (a long, b short); a portrait room is transposed. */
interface Draft {
  walls: Rect[];
  plinths: ({ rect: Rect } | { round: [number, number, number] })[];
  art: { p: [number, number]; n: [number, number]; len: number }[];
  lamps: [number, number][];
}

function draft(index: number, a: number, b: number, t: number, rand: () => number): Draft {
  const j = (k: number): number => (rand() - 0.5) * k;
  const sq = (cx: number, cy: number, w: number, h: number): { rect: Rect } => ({ rect: { x: cx - w / 2, y: cy - h / 2, w, h } });
  const len = Math.min(b * 0.2, a * 0.14);
  if (index === 0) {
    return {
      walls: [
        { x: 0.34 * a - t / 2, y: -t, w: t, h: 0.6 * b + t },
        { x: 0.66 * a - t / 2, y: 0.4 * b, w: t, h: 0.6 * b + t },
      ],
      plinths: [sq(0.5 * a + j(0.04 * a), 0.5 * b, 0.12 * b, 0.12 * b), sq(0.18 * a, 0.72 * b + j(0.05 * b), 0.14 * b, 0.1 * b), { round: [0.84 * a, 0.3 * b + j(0.06 * b), 0.075 * b] }],
      art: [
        { p: [0.15 * a, 0], n: [0, 1], len },
        { p: [0.82 * a, 0], n: [0, 1], len },
        { p: [0.45 * a, b], n: [0, -1], len },
        { p: [0, 0.5 * b], n: [1, 0], len },
        { p: [0.34 * a + t / 2, 0.3 * b], n: [1, 0], len },
        { p: [0.66 * a - t / 2, 0.7 * b], n: [-1, 0], len },
      ],
      lamps: [[0.15, 0.35], [0.5, 0.88], [0.85, 0.7]],
    };
  }
  if (index === 1) {
    return {
      walls: [
        { x: -t, y: 0.48 * b - t / 2, w: 0.42 * a + t, h: t },
        { x: 0.64 * a - t / 2, y: 0.3 * b, w: t, h: 0.7 * b + t },
        { x: 0.22 * a, y: 0.16 * b, w: 0.2 * a, h: t },
      ],
      plinths: [sq(0.46 * a + j(0.04 * a), 0.76 * b, 0.14 * b, 0.1 * b), { round: [0.82 * a, 0.62 * b + j(0.08 * b), 0.08 * b] }, sq(0.2 * a, 0.82 * b, 0.1 * b, 0.1 * b)],
      art: [
        { p: [0.55 * a, 0], n: [0, 1], len },
        { p: [a, 0.55 * b], n: [-1, 0], len },
        { p: [0.2 * a, b], n: [0, -1], len },
        { p: [0.2 * a, 0.48 * b - t / 2], n: [0, -1], len },
        { p: [0.3 * a, 0.48 * b + t / 2], n: [0, 1], len },
        { p: [0.64 * a - t / 2, 0.7 * b], n: [-1, 0], len },
      ],
      lamps: [[0.1, 0.25], [0.5, 0.62], [0.88, 0.2]],
    };
  }
  return {
    walls: [
      { x: 0.5 * a - t / 2, y: -t, w: t, h: 0.55 * b + t },
      { x: 0.3 * a, y: 0.68 * b - t / 2, w: 0.48 * a, h: t },
    ],
    plinths: [{ round: [0.25 * a, 0.35 * b + j(0.06 * b), 0.08 * b] }, sq(0.8 * a, 0.36 * b + j(0.08 * b), 0.12 * b, 0.12 * b), sq(0.14 * a, 0.82 * b, 0.14 * b, 0.08 * b)],
    art: [
      { p: [0.25 * a, 0], n: [0, 1], len },
      { p: [0.78 * a, 0], n: [0, 1], len },
      { p: [0, 0.62 * b], n: [1, 0], len },
      { p: [a, 0.4 * b], n: [-1, 0], len },
      { p: [0.5 * a - t / 2, 0.25 * b], n: [-1, 0], len },
      { p: [0.54 * a, 0.68 * b + t / 2], n: [0, 1], len },
    ],
    lamps: [[0.2, 0.9], [0.75, 0.15], [0.5, 0.9]],
  };
}

export function buildScene(index: number, rect: Rect, seed = 1): Scene {
  const portrait = rect.h > rect.w;
  const a = Math.max(rect.w, rect.h);
  const b = Math.min(rect.w, rect.h);
  const t = Math.max(6, Math.min(14, b * 0.03));
  const d = draft(((index % LAYOUTS) + LAYOUTS) % LAYOUTS, a, b, t, rng(seed * 31 + index));

  // Draft coordinates are (long, short); a portrait room swaps them.
  const at = (x: number, y: number): Pt => (portrait ? new Pt(rect.x + y, rect.y + x) : new Pt(rect.x + x, rect.y + y));
  const vec = (x: number, y: number): Pt => (portrait ? new Pt(y, x) : new Pt(x, y));
  const box = (r: Rect): Group => Group.fromArray([at(r.x, r.y), at(r.x + r.w, r.y), at(r.x + r.w, r.y + r.h), at(r.x, r.y + r.h)]);

  const floor = Group.fromArray([new Pt(rect.x, rect.y), new Pt(rect.x + rect.w, rect.y), new Pt(rect.x + rect.w, rect.y + rect.h), new Pt(rect.x, rect.y + rect.h)]);
  const obstacles: Group[] = d.walls.map(box);
  const plinths: number[] = [];
  for (const p of d.plinths) {
    plinths.push(obstacles.length);
    if ('rect' in p) obstacles.push(box(p.rect));
    else obstacles.push(Polygon.fromCenter(at(p.round[0], p.round[1]), p.round[2], ROUND_SIDES));
  }

  const segments: Group[] = [];
  for (const poly of [floor, ...obstacles]) {
    for (let i = 0; i < poly.length; i++) segments.push(Group.fromArray([poly[i]!, poly[(i + 1) % poly.length]!]));
  }

  const art: Artwork[] = d.art.map((q) => {
    const p = at(q.p[0], q.p[1]);
    const n = vec(q.n[0], q.n[1]);
    const tan = new Pt(-n.y, n.x);
    return { a: p.$subtract(tan.$multiply(q.len / 2)), b: p.$add(tan.$multiply(q.len / 2)), eye: p.$add(n.$multiply(5)), normal: n };
  });

  const lampStarts = d.lamps.map(([x, y]): [number, number] => {
    const p = at(x * a, y * b);
    return [(p.x - rect.x) / rect.w, (p.y - rect.y) / rect.h];
  });

  return { rect, floor, obstacles, segments, plinths, art, thickness: t, lampStarts };
}

/** True when a lamp may stand at `p`: on the floor, a little off the walls, outside every obstacle. */
export function canStand(scene: Scene, p: Pt | [number, number], inset = 8): boolean {
  const { x, y, w, h } = scene.rect;
  const px = p[0];
  const py = p[1];
  if (px < x + inset || py < y + inset || px > x + w - inset || py > y + h - inset) return false;
  const pt = new Pt(px, py);
  return !scene.obstacles.some((o) => Polygon.hasIntersectPoint(o, pt) || nearEdge(o, pt, inset * 0.6));
}

function nearEdge(poly: Group, p: Pt, r: number): boolean {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y) < r) return true;
  }
  return false;
}

/** The closest standing point to `p` (itself when valid), found by widening rings. */
export function nearestStand(scene: Scene, p: [number, number]): [number, number] {
  if (canStand(scene, p)) return p;
  for (let r = 6; r < 600; r += 6) {
    for (let k = 0; k < 16; k++) {
      const q: [number, number] = [p[0] + Math.cos((k / 16) * Math.PI * 2) * r, p[1] + Math.sin((k / 16) * Math.PI * 2) * r];
      if (canStand(scene, q)) return q;
    }
  }
  return [scene.rect.x + scene.rect.w / 2, scene.rect.y + 12];
}
