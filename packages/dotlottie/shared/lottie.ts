// Lottie JSON builders for animations written in code: layers, shapes, keys
//
// These only spell out the Lottie format (docs: format/lottie-json/specification and the
// lottie-docs schema): every function returns the plain JSON object the spec describes, so an
// example's animation reads as a tree of layers and shapes. The player sees ordinary JSON.

export type Vec = number[];
export type Value = number | Vec;
/** Static or animated property: `{ a: 0, k }` or `{ a: 1, k: Keyframe[] }`, optionally slotted. */
export interface Prop {
  a: 0 | 1;
  k: unknown;
  sid?: string;
}
export type Json = Record<string, unknown>;

/** `#rrggbb` → `[r, g, b]` in 0–1, the colour form Lottie and the theme rules use. */
export function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** A static property. */
export const value = (k: Value, sid?: string): Prop => (sid ? { a: 0, k, sid } : { a: 0, k });

/** Bezier easing handles: `o` leaves a keyframe, `i` reaches the next one (0–1 time/value). */
export interface Ease {
  o: { x: number[]; y: number[] };
  i: { x: number[]; y: number[] };
}
export const EASE = {
  linear: { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } },
  inOut: { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } },
  out: { o: { x: [0.16], y: [1] }, i: { x: [0.3], y: [1] } },
  in: { o: { x: [0.55], y: [0] }, i: { x: [0.9], y: [0.4] } },
  hold: null,
} satisfies Record<string, Ease | null>;

/**
 * An animated property from `[frame, value]` pairs. Each keyframe eases into the next with
 * `ease` (default in-out); `EASE.hold` makes it a step (`h: 1`).
 */
export function keys(frames: readonly (readonly [number, Value])[], ease: Ease | null = EASE.inOut, sid?: string): Prop {
  const k = frames.map(([t, v], i) => {
    const s = Array.isArray(v) ? v : [v];
    if (i === frames.length - 1) return { t, s };
    return ease ? { t, s, o: ease.o, i: ease.i } : { t, s, h: 1 };
  });
  return sid ? { a: 1, k, sid } : { a: 1, k };
}

export interface TransformInit {
  p?: Prop | Vec; // position
  a?: Prop | Vec; // anchor
  s?: Prop | Vec; // scale, percent
  r?: Prop | number; // rotation, degrees
  o?: Prop | number; // opacity, 0–100
}
const prop = (v: Prop | Value | undefined, fallback: Value): Prop =>
  v === undefined ? value(fallback) : typeof v === 'object' && !Array.isArray(v) ? v : value(v);

/** A layer transform (`ks`) with the identity defaults filled in. */
export function transform(t: TransformInit = {}): Json {
  return { p: prop(t.p, [0, 0]), a: prop(t.a, [0, 0]), s: prop(t.s, [100, 100]), r: prop(t.r, 0), o: prop(t.o, 100) };
}

export interface LayerInit extends TransformInit {
  ind?: number;
  parent?: number;
  ip?: number;
  op?: number;
  /** Extra layer fields (masksProperties, tt, bm, ...), merged in as given. */
  extra?: Json;
}

let nextInd = 1;
/** A shape layer (`ty: 4`). Layer indices count up unless `ind` is given. */
export function shapeLayer(nm: string, shapes: Json[], init: LayerInit = {}): Json {
  return {
    ty: 4, nm, ind: init.ind ?? nextInd++, ...(init.parent ? { parent: init.parent } : {}),
    ip: init.ip ?? 0, op: init.op ?? 9999, st: 0, sr: 1, ks: transform(init), shapes, ...init.extra,
  };
}

export const ellipse = (size: Prop | Vec, p: Prop | Vec = [0, 0]): Json => ({ ty: 'el', nm: 'Ellipse', p: prop(p, [0, 0]), s: prop(size, [0, 0]) });
export const rect = (size: Prop | Vec, p: Prop | Vec = [0, 0], r: Prop | number = 0): Json => ({ ty: 'rc', nm: 'Rect', p: prop(p, [0, 0]), s: prop(size, [0, 0]), r: prop(r, 0) });

/** A star (`sy: 1`) or polygon (`sy: 2`) with `points` corners; radii in px. */
export function star(points: Prop | number, outer: Prop | number, inner: Prop | number = 0, polygon = false): Json {
  const base = { ty: 'sr', nm: 'Star', sy: polygon ? 2 : 1, p: value([0, 0]), r: value(0), pt: prop(points, 5), or: prop(outer, 50), os: value(0) };
  return polygon ? base : { ...base, ir: prop(inner, 25), is: value(0) };
}

/** A Bezier path through `v`; `i`/`o` are tangents relative to each vertex (zeros = straight). */
export function bezier(v: Vec[], closed = true, i: Vec[] = v.map(() => [0, 0]), o: Vec[] = v.map(() => [0, 0])): Json {
  return { c: closed, v, i, o };
}
/** A path shape from a static bezier or an animated `{a: 1, k: [{t, s: [bezier]}]}`. */
export const path = (ks: Prop | Json): Json => ({ ty: 'sh', nm: 'Path', ks: 'a' in ks ? ks : value(ks as never) });

export function fill(color: Prop | Vec, opacity: Prop | number = 100): Json {
  return { ty: 'fl', nm: 'Fill', c: prop(color, [1, 1, 1]), o: prop(opacity, 100), r: 1 };
}
export function stroke(color: Prop | Vec, width: Prop | number, opacity: Prop | number = 100): Json {
  return { ty: 'st', nm: 'Stroke', c: prop(color, [1, 1, 1]), o: prop(opacity, 100), w: prop(width, 1), lc: 2, lj: 2, ml: 4 };
}

/** Linear (`t: 1`) or radial (`t: 2`) gradient fill. `stops` are `[offset, [r, g, b]]` pairs. */
export function gradientFill(stops: [number, Vec][], start: Vec, end: Vec, radial = false, sid?: string): Json {
  const k = stops.flatMap(([at, c]) => [at, c[0]!, c[1]!, c[2]!]);
  // A gradient slot's "sid" sits on the gradient object `g`, not on its colour property `g.k`.
  const g = sid ? { p: stops.length, k: value(k), sid } : { p: stops.length, k: value(k) };
  return { ty: 'gf', nm: 'Gradient', o: value(100), r: 1, t: radial ? 2 : 1, s: value(start), e: value(end), g };
}

/** Trim paths: show the stretch from `s` to `e` percent of each path, shifted by `o` degrees. */
export function trim(s: Prop | number, e: Prop | number, o: Prop | number = 0): Json {
  return { ty: 'tm', nm: 'Trim', s: prop(s, 0), e: prop(e, 100), o: prop(o, 0), m: 1 };
}

/** Repeater: `copies` copies, each one offset by the given transform from the previous. */
export function repeater(copies: Prop | number, step: TransformInit & { so?: number; eo?: number }): Json {
  const tr = { ...transform(step), ty: 'tr', so: value(step.so ?? 100), eo: value(step.eo ?? 100) };
  return { ty: 'rp', nm: 'Repeater', c: prop(copies, 3), o: value(0), m: 1, tr };
}

/** A group: its items plus the group transform Lottie requires as the last item. */
export function group(nm: string, items: Json[], t: TransformInit = {}): Json {
  return { ty: 'gr', nm, it: [...items, { ty: 'tr', ...transform(t) }] };
}

export interface AnimationInit {
  w: number;
  h: number;
  /** Frames per second (default 60). */
  fr?: number;
  /** Out point: the animation runs frames 0 … op. */
  op: number;
  layers: Json[];
  markers?: { cm: string; tm: number; dr: number }[];
  slots?: Record<string, { p: Prop | Json }>;
  assets?: Json[];
  fonts?: Json;
  nm?: string;
}

/** The top-level Lottie object. Layers are listed top-most first, as in the format. */
export function animation(init: AnimationInit): Json {
  return {
    v: '5.12.0', fr: init.fr ?? 60, ip: 0, op: init.op, w: init.w, h: init.h, nm: init.nm ?? 'showcase', ddd: 0,
    assets: init.assets ?? [], layers: init.layers, markers: init.markers ?? [],
    ...(init.slots ? { slots: init.slots } : {}), ...(init.fonts ? { fonts: init.fonts } : {}),
  };
}
