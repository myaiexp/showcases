// Race Replay: small geometry helpers (smooth splines through points, a seeded random) shared by the map files
export type Pt = [number, number];

/** Bezier control points of the Catmull-Rom segment p1 -> p2 (tension 1/6). */
function controls(p0: Pt, p1: Pt, p2: Pt, p3: Pt): [Pt, Pt] {
  return [
    [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
    [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
  ];
}

const at = (pts: Pt[], i: number, closed: boolean): Pt => {
  const n = pts.length;
  if (closed) return pts[((i % n) + n) % n]!;
  return pts[Math.max(0, Math.min(n - 1, i))]!;
};

const r1 = (v: number): string => (Math.round(v * 10) / 10).toString();

/** SVG path data for a smooth curve through `pts` (open, or closed with Z). */
export function spline(pts: Pt[], closed = false): string {
  let d = `M${r1(pts[0]![0])},${r1(pts[0]![1])}`;
  const segs = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < segs; i++) {
    const [c1, c2] = controls(at(pts, i - 1, closed), at(pts, i, closed), at(pts, i + 1, closed), at(pts, i + 2, closed));
    const p2 = at(pts, i + 1, closed);
    d += `C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** The same open curve as `spline`, flattened to points (`per` samples per segment). */
export function flatten(pts: Pt[], per = 16): Pt[] {
  const out: Pt[] = [pts[0]!];
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = at(pts, i, false);
    const p2 = at(pts, i + 1, false);
    const [c1, c2] = controls(at(pts, i - 1, false), p1, p2, at(pts, i + 2, false));
    for (let s = 1; s <= per; s++) {
      const t = s / per;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      out.push([a * p1[0] + b * c1[0] + c * c2[0] + d * p2[0], a * p1[1] + b * c1[1] + c * c2[1] + d * p2[1]]);
    }
  }
  return out;
}

/** Distance from `p` to the nearest of `line`'s points. */
export function nearest(p: Pt, line: Pt[]): number {
  let best = Infinity;
  for (const q of line) best = Math.min(best, Math.hypot(p[0] - q[0], p[1] - q[1]));
  return best;
}

/** A small seeded generator, so the map is the same on every mount. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NS = 'http://www.w3.org/2000/svg';

/** An SVG element with attributes, appended to `parent` when given. */
export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.append(e);
  return e;
}
