// Plot plan: per-face hatch styles, pen strokes in plotting order, and the pen's position along them
import { compose, primitiveCount, seededPoster, type Face, type Rect } from './compose.ts';
import { hatch, inside, segLength, type Seg } from './hatch.ts';

export const INK_COUNT = 3;
/** A pen-up move costs this share of the same distance drawn, so it runs faster than drawing. */
const TRAVEL = 0.3;
/** Hatch modes a tap cycles through: left blank, hatched, cross-hatched, dense. */
const MODES = 4;

export interface FaceStyle {
  mode: number;
  ink: number;
  angle: number;
  gap: number;
  phase: number;
  outline: boolean;
}

export interface Stroke {
  ink: number;
  face: number;
  /** Flat x, y pairs. */
  xy: number[];
  len: number;
}

export interface Plan {
  strokes: Stroke[];
  /** Cost at which each stroke starts and ends drawing; the gap before a start is the pen-up move. */
  t0: number[];
  t1: number[];
  total: number;
  /** Pen length drawn, in px, without the moves. */
  drawn: number;
}

export interface Poster {
  seed: number;
  art: Rect;
  faces: Face[];
  styles: FaceStyle[];
  /** Face indices in plotting order; a face a reader taps goes to the end. */
  order: number[];
  spacing: number;
  /** Hard cap on hatch segments; spacing widens until the poster fits. */
  cap: number;
  per: Stroke[][];
  plan: Plan;
}

/** Pen state at a cost: lifted while travelling, or `index` into the stroke it is drawing. */
export interface Pen {
  x: number;
  y: number;
  down: boolean;
  index: number;
  /** Strokes finished so far. */
  done: number;
}

function styleFor(rand: () => number, i: number): FaceStyle {
  const r = rand();
  const base = [0.26, 0.79, 1.31, 1.83, 2.35, 2.87][Math.floor(rand() * 6)]!;
  return {
    mode: r < 0.12 ? 0 : r < 0.62 ? 1 : r < 0.86 ? 2 : 3,
    ink: Math.floor(rand() * INK_COUNT),
    angle: base + (rand() - 0.5) * 0.12 + (i % 2) * 0.01,
    gap: 0.8 + rand() * 0.6,
    phase: rand() * 10,
    outline: rand() < 0.55,
  };
}

function ring(r: ArrayLike<number>[]): number[] {
  const xy: number[] = [];
  for (const p of r) xy.push(p[0]!, p[1]!);
  xy.push(r[0]![0]!, r[0]![1]!);
  return xy;
}

function seg(s: Seg, ink: number, face: number, flip: boolean): Stroke {
  const xy = flip ? [s[2], s[3], s[0], s[1]] : [s[0], s[1], s[2], s[3]];
  return { ink, face, xy, len: segLength(s) };
}

/** Outline rings first, then each hatch layer with alternate lines reversed so the pen does not backtrack. */
export function faceStrokes(face: Face, style: FaceStyle, index: number, spacing: number): Stroke[] {
  const out: Stroke[] = [];
  if (style.outline || style.mode === 0) {
    for (const r of face.rings) {
      const xy = ring(r);
      let len = 0;
      for (let i = 2; i < xy.length; i += 2) len += Math.hypot(xy[i]! - xy[i - 2]!, xy[i + 1]! - xy[i - 1]!);
      out.push({ ink: style.ink, face: index, xy, len });
    }
  }
  if (style.mode === 0) return out;
  const gap = spacing * style.gap * (style.mode === 3 ? 0.55 : 1);
  hatch(face.rings, style.angle, gap, style.phase).forEach((s, k) => out.push(seg(s, style.ink, index, k % 2 === 1)));
  if (style.mode === 2) {
    hatch(face.rings, style.angle + 1.15, gap * 1.15, style.phase + 3).forEach((s, k) => out.push(seg(s, style.ink, index, k % 2 === 1)));
  }
  return out;
}

const hatchCount = (per: Stroke[][]): number => per.reduce((n, s) => n + s.filter((k) => k.xy.length === 4).length, 0);

/** Pens one at a time, nearest face next, starting from the sheet's top-left corner. */
function initialOrder(faces: Face[], styles: FaceStyle[], from: { x: number; y: number }): number[] {
  const order: number[] = [];
  let at = from;
  for (let ink = 0; ink < INK_COUNT; ink++) {
    const left = faces.map((_, i) => i).filter((i) => styles[i]!.ink === ink);
    while (left.length) {
      let best = 0;
      let bd = Infinity;
      left.forEach((f, k) => {
        const d = Math.hypot(faces[f]!.cx - at.x, faces[f]!.cy - at.y);
        if (d < bd) {
          bd = d;
          best = k;
        }
      });
      const f = left.splice(best, 1)[0]!;
      order.push(f);
      at = { x: faces[f]!.cx, y: faces[f]!.cy };
    }
  }
  return order;
}

export function buildPlan(per: Stroke[][], order: number[], home: { x: number; y: number }): Plan {
  const strokes: Stroke[] = [];
  const t0: number[] = [];
  const t1: number[] = [];
  let cost = 0;
  let drawn = 0;
  let px = home.x;
  let py = home.y;
  for (const f of order) {
    for (const s of per[f]!) {
      cost += Math.hypot(s.xy[0]! - px, s.xy[1]! - py) * TRAVEL;
      strokes.push(s);
      t0.push(cost);
      cost += s.len;
      t1.push(cost);
      drawn += s.len;
      px = s.xy[s.xy.length - 2]!;
      py = s.xy[s.xy.length - 1]!;
    }
  }
  return { strokes, t0, t1, total: cost, drawn };
}

function rebuild(p: Poster): void {
  p.plan = buildPlan(p.per, p.order, { x: p.art.x, y: p.art.y });
}

export function createPoster(seed: number, art: Rect, preview: boolean): Poster {
  const faces = compose(seed, art, primitiveCount(art, preview));
  const rand = seededPoster(seed + 977);
  const styles = faces.map((_, i) => styleFor(rand, i));
  const cap = preview ? 520 : 1500;
  let spacing = Math.max(3.4, Math.min(8, Math.min(art.w, art.h) / 80)) * (preview ? 1.25 : 1);
  let per: Stroke[][] = [];
  // Widen the spacing until the hatching fits the cap.
  for (let tries = 0; tries < 6; tries++) {
    per = faces.map((f, i) => faceStrokes(f, styles[i]!, i, spacing));
    if (hatchCount(per) <= cap) break;
    spacing *= 1.22;
  }
  const order = initialOrder(faces, styles, { x: art.x, y: art.y });
  const poster: Poster = { seed, art, faces, styles, order, spacing, cap, per, plan: buildPlan(per, order, { x: art.x, y: art.y }) };
  return poster;
}

/** The face under a point, or -1: even-odd over its rings (Polygon.hasIntersectPoint), so a hole is not the face. */
export function faceAt(p: Poster, x: number, y: number): number {
  for (let i = 0; i < p.faces.length; i++) {
    if (inside(p.faces[i]!.rings, x, y)) return i;
  }
  return -1;
}

/**
 * Next hatch for a face (skipping any that would pass the cap); the face moves to the end of the plot.
 * Returns the cost the pen should rewind to, so the new strokes are drawn by the pen.
 */
export function cycleFace(p: Poster, i: number): number {
  const st = p.styles[i]!;
  const others = hatchCount(p.per) - hatchCount([p.per[i]!]);
  for (let n = 0; n < MODES; n++) {
    st.mode = (st.mode + 1) % MODES;
    if (st.mode === 1) {
      st.ink = (st.ink + 1) % INK_COUNT;
      st.angle += 0.7;
    }
    const next = faceStrokes(p.faces[i]!, st, i, p.spacing);
    if (others + hatchCount([next]) <= p.cap) {
      p.per[i] = next;
      break;
    }
  }
  p.order = [...p.order.filter((f) => f !== i), i];
  rebuild(p);
  const first = p.plan.strokes.findIndex((s) => s.face === i);
  return first > 0 ? p.plan.t1[first - 1]! : 0;
}

/** Where the pen is when it has spent `cost`. */
export function penAt(plan: Plan, cost: number): Pen {
  const n = plan.strokes.length;
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (plan.t1[mid]! <= cost) lo = mid + 1;
    else hi = mid;
  }
  const done = lo;
  const s = plan.strokes[done];
  if (!s) {
    const last = plan.strokes[n - 1];
    return { x: last?.xy[last.xy.length - 2] ?? 0, y: last?.xy[last.xy.length - 1] ?? 0, down: false, index: n, done };
  }
  const t0 = plan.t0[done]!;
  if (cost < t0) {
    const prev = plan.strokes[done - 1];
    const px = prev ? prev.xy[prev.xy.length - 2]! : s.xy[0]!;
    const py = prev ? prev.xy[prev.xy.length - 1]! : s.xy[1]!;
    const from = prev ? plan.t1[done - 1]! : 0;
    const k = t0 > from ? (cost - from) / (t0 - from) : 1;
    return { x: px + (s.xy[0]! - px) * k, y: py + (s.xy[1]! - py) * k, down: false, index: done, done };
  }
  const at = pointAlong(s, (cost - t0) / Math.max(1e-6, s.len));
  return { x: at[0], y: at[1], down: true, index: done, done };
}

/** A point a fraction of the way along a stroke's polyline. */
export function pointAlong(s: Stroke, f: number): [number, number] {
  let left = Math.max(0, Math.min(1, f)) * s.len;
  for (let i = 2; i < s.xy.length; i += 2) {
    const dx = s.xy[i]! - s.xy[i - 2]!;
    const dy = s.xy[i + 1]! - s.xy[i - 1]!;
    const d = Math.hypot(dx, dy);
    if (left <= d || i === s.xy.length - 2) {
      const k = d > 0 ? Math.min(1, left / d) : 1;
      return [s.xy[i - 2]! + dx * k, s.xy[i - 1]! + dy * k];
    }
    left -= d;
  }
  return [s.xy[0]!, s.xy[1]!];
}

/** The part of a stroke the pen has drawn, as a polyline of [x, y] points. */
export function partial(s: Stroke, f: number): number[][] {
  const out = [[s.xy[0]!, s.xy[1]!]];
  let left = Math.max(0, Math.min(1, f)) * s.len;
  for (let i = 2; i < s.xy.length && left > 0; i += 2) {
    const dx = s.xy[i]! - s.xy[i - 2]!;
    const dy = s.xy[i + 1]! - s.xy[i - 1]!;
    const d = Math.hypot(dx, dy);
    const k = d > 0 ? Math.min(1, left / d) : 1;
    out.push([s.xy[i - 2]! + dx * k, s.xy[i - 1]! + dy * k]);
    left -= d;
  }
  if (out.length < 2) out.push(out[0]!);
  return out;
}
