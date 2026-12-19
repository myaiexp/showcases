// The map sheet's pure logic: detents, camera targets, pan clamps, zoom about a point
export type Detent = 'peek' | 'half' | 'full';
export interface Detents {
  peek: number;
  half: number;
  full: number;
}
export interface Size {
  w: number;
  h: number;
}
export interface Pt {
  x: number;
  y: number;
}
export interface Inset {
  left: number;
  bottom: number;
}

export const MAX_ZOOM = 3;
/** Space above the full sheet for the search bar, and the visible height of the peeking sheet. */
const TOP = 64;
const PEEK_VISIBLE = 160;

/** The sheet's top edge at each detent, for a scene `h` tall. The sheet is placed by that top edge. */
export function detentYs(h: number): Detents {
  const full = TOP;
  const peek = Math.max(full + 120, h - PEEK_VISIBLE);
  const half = Math.round(Math.min(peek - 60, Math.max(full + 90, h * 0.5)));
  return { peek, half, full };
}

const ORDER: Detent[] = ['full', 'half', 'peek'];

export function nearestDetent(y: number, ys: Detents): Detent {
  return ORDER.reduce((best, d) => (Math.abs(ys[d] - y) < Math.abs(ys[best] - y) ? d : best), 'half' as Detent);
}

/** Where a release lands: the position the sheet would coast to (velocity in px/s), then the nearest detent. */
export function projectDetent(y: number, velocity: number, ys: Detents, lead = 0.2): Detent {
  return nearestDetent(y + velocity * lead, ys);
}

/** 0 with the sheet at peek, 1 at full: what the map's dim and the search bar follow. */
export function rise(y: number, ys: Detents): number {
  return Math.min(1, Math.max(0, (ys.peek - y) / Math.max(1, ys.peek - ys.full)));
}

/** A value held to [lo, hi] but letting `give` of the overshoot through, like an elastic edge. */
export function soften(v: number, lo: number, hi: number, give = 0.3): number {
  if (v < lo) return lo + (v - lo) * give;
  if (v > hi) return hi + (v - hi) * give;
  return v;
}

/** The smallest zoom at which the map still covers the view. */
export function minZoom(view: Size, world: Size): number {
  return Math.max(view.w / world.w, view.h / world.h);
}

export const clampZoom = (z: number, view: Size, world: Size): number => Math.min(MAX_ZOOM, Math.max(minZoom(view, world), z));

/**
 * The layer sits at the view's top-left and scales about its own centre, so a world point p lands at
 * C + (p - C) * zoom + t on screen, with C the world's centre. This is the range t may take.
 */
export function panBounds(zoom: number, view: Size, world: Size): { x: [number, number]; y: [number, number] } {
  const axis = (v: number, w: number): [number, number] => {
    const lo = v - (w / 2) * (1 + zoom);
    const hi = -(w / 2) * (1 - zoom);
    return lo <= hi ? [lo, hi] : [(lo + hi) / 2, (lo + hi) / 2];
  };
  return { x: axis(view.w, world.w), y: axis(view.h, world.h) };
}

export function clampPan(t: Pt, zoom: number, view: Size, world: Size): Pt {
  const b = panBounds(zoom, view, world);
  return { x: Math.min(b.x[1], Math.max(b.x[0], t.x)), y: Math.min(b.y[1], Math.max(b.y[0], t.y)) };
}

/** The camera offset that puts world point `p` in the middle of the part of the view the sheet leaves free. */
export function cameraTarget(p: Pt, zoom: number, view: Size, world: Size, inset: Inset = { left: 0, bottom: 0 }): Pt {
  const fx = (inset.left + view.w) / 2;
  const fy = (view.h - inset.bottom) / 2;
  const cx = world.w / 2;
  const cy = world.h / 2;
  return clampPan({ x: fx - cx - (p.x - cx) * zoom, y: fy - cy - (p.y - cy) * zoom }, zoom, view, world);
}

/** The offset after zooming from `from` to `to` with screen point `focus` held still. */
export function zoomAbout(t: Pt, from: number, to: number, focus: Pt, world: Size): Pt {
  const cx = world.w / 2;
  const cy = world.h / 2;
  const k = to / from;
  return { x: focus.x - cx - (focus.x - cx - t.x) * k, y: focus.y - cy - (focus.y - cy - t.y) * k };
}

/** Distance from (x, y) to a polyline. */
export function distToPolyline(x: number, y: number, line: readonly (readonly [number, number])[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1]!;
    const [bx, by] = line[i]!;
    const dx = bx - ax;
    const dy = by - ay;
    const u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + u * dx), y - (ay + u * dy)));
  }
  return best;
}

export const matches = (cat: string, filter: string): boolean => filter === 'all' || cat === filter;

/** A small seeded generator, so the town is the same every time. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
