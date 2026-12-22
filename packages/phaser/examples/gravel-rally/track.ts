// Gravel Rally track model: seeded closed spline, surfaces, gates, queries
import { seeded } from '@/random.ts';
import { angleDiff } from './angle.ts';

export type Surface = 'tarmac' | 'gravel' | 'grass';

/** Half the road's width, then the forest wall the car cannot pass. */
export const HALF = 62;
export const LIMIT = HALF + 74;
/** The tightest corner the generator allows (px radius). */
export const MIN_RADIUS = 140;
/** Sample spacing along the centre line, px. */
const SPACING = 10;
/** Gates per lap, the start line included. */
export const GATES = 5;

export interface Gate {
  /** Arc length along the centre line. */
  s: number;
  x: number;
  y: number;
  /** Heading of the road there. */
  a: number;
}

export interface Track {
  seed: number;
  n: number;
  step: number;
  length: number;
  /** Centre line samples, evenly spaced by arc length; sample i is at s = i * step. */
  x: number[];
  y: number[];
  /** Heading at each sample. */
  a: number[];
  /** Curvature (1/px) at each sample, positive turning right (clockwise on screen). */
  k: number[];
  /** Arc ranges `[from, to)` of tarmac (a range may reach past `length` or below 0 and wraps). */
  tarmac: [number, number][];
  /** gates[0] is the start line at s = 0; the rest are checkpoints in driving order. */
  gates: Gate[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

export interface Near {
  /** Nearest centre-line point, its arc length, heading and curvature. */
  s: number;
  x: number;
  y: number;
  a: number;
  k: number;
  /** Signed distance from the centre line, positive on the right of the driving direction. */
  off: number;
}

const wrap = (v: number, m: number): number => ((v % m) + m) % m;

type P = { x: number; y: number };

/** Closed Catmull-Rom through `pts`, `per` samples a segment. */
function spline(pts: P[], per: number): P[] {
  const out: P[] = [];
  const m = pts.length;
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i + m - 1) % m]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % m]!;
    const p3 = pts[(i + 2) % m]!;
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number): number =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  return out;
}

/** Control points: a stretched ring with low harmonics and a little noise; `tries` damps the wobble. */
function controls(seed: number, tries: number): P[] {
  const r = seeded(seed * 7919 + tries * 104729 + 17);
  const k = 18;
  const damp = 0.88 ** tries;
  const phase = [0, 0, 1, 2, 3, 4].map(() => r() * Math.PI * 2);
  const amp = [0, 0, 0.36, 0.15, 0.085, 0.05].map((v) => v * (0.35 + r() * 0.65) * damp);
  const flip = r() < 0.5 ? -1 : 1;
  const pts: P[] = [];
  for (let i = 0; i < k; i++) {
    const th = (i / k) * Math.PI * 2;
    let rad = 1 + (r() - 0.5) * 0.07 * damp;
    for (let h = 2; h <= 5; h++) rad += amp[h]! * Math.cos(h * th + phase[h]!);
    pts.push({ x: 1180 * rad * Math.cos(th), y: flip * 760 * rad * Math.sin(th) });
  }
  return pts;
}

/** Resamples a dense closed polyline to evenly spaced points. */
function resample(dense: P[]): { x: number[]; y: number[]; length: number } {
  const m = dense.length;
  const cum = [0];
  for (let i = 1; i <= m; i++) {
    const a = dense[i - 1]!;
    const b = dense[i % m]!;
    cum.push(cum[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const length = cum[m]!;
  const n = Math.round(length / SPACING);
  const xs: number[] = [];
  const ys: number[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const target = (i / n) * length;
    while (cum[j + 1]! < target) j++;
    const a = dense[j]!;
    const b = dense[(j + 1) % m]!;
    const f = (target - cum[j]!) / (cum[j + 1]! - cum[j]! || 1);
    xs.push(a.x + (b.x - a.x) * f);
    ys.push(a.y + (b.y - a.y) * f);
  }
  return { x: xs, y: ys, length };
}

function build(seed: number, pts: P[]): Track {
  const { x, y, length } = resample(spline(pts, 40));
  const n = x.length;
  const step = length / n;
  const a: number[] = [];
  for (let i = 0; i < n; i++) {
    a.push(Math.atan2(y[(i + 1) % n]! - y[(i + n - 1) % n]!, x[(i + 1) % n]! - x[(i + n - 1) % n]!));
  }
  const raw = a.map((_, i) => angleDiff(a[(i + n - 2) % n]!, a[(i + 2) % n]!) / (4 * step));
  const k = raw.map((_, i) => {
    let sum = 0;
    for (let d = -3; d <= 3; d++) sum += raw[(i + d + n) % n]!;
    return sum / 7;
  });
  const r = seeded(seed * 31 + 5);
  const tarmac: [number, number][] = [[-length * (0.05 + r() * 0.04), length * (0.1 + r() * 0.05)]];
  const s1 = length * (0.34 + r() * 0.14);
  tarmac.push([s1, s1 + length * (0.12 + r() * 0.06)]);
  const s2 = length * (0.7 + r() * 0.08);
  tarmac.push([s2, s2 + length * (0.07 + r() * 0.05)]);
  const t: Track = {
    seed,
    n,
    step,
    length,
    x,
    y,
    a,
    k,
    tarmac,
    gates: [],
    bounds: { minX: Math.min(...x), minY: Math.min(...y), maxX: Math.max(...x), maxY: Math.max(...y) },
  };
  for (let g = 0; g < GATES; g++) {
    const s = (g / GATES) * length;
    const p = pointAt(t, s);
    t.gates.push({ s, x: p.x, y: p.y, a: p.a });
  }
  return t;
}

/** Why a track is not acceptable, or null when it is fine: corners too tight, or two parts too close. */
export function problemWith(t: Track): string | null {
  let maxK = 0;
  for (const v of t.k) maxK = Math.max(maxK, Math.abs(v));
  if (maxK > 1 / MIN_RADIUS) return `corner radius ${Math.round(1 / maxK)}`;
  const gap = Math.ceil(520 / t.step);
  const need = 2 * LIMIT + 50;
  for (let i = 0; i < t.n; i++) {
    for (let j = i + gap; j < t.n; j++) {
      if (Math.min(j - i, t.n - (j - i)) < gap) continue;
      const dx = t.x[i]! - t.x[j]!;
      if (Math.abs(dx) < need && Math.hypot(dx, t.y[i]! - t.y[j]!) < need) return `clearance at ${i},${j}`;
    }
  }
  return null;
}

/** The stage for `seed`: always the same track, always valid (the wobbles shrink until it is). */
export function makeTrack(seed: number): Track {
  for (let tries = 0; tries < 14; tries++) {
    const t = build(seed, controls(seed, tries));
    if (!problemWith(t)) return t;
  }
  const ring = Array.from({ length: 18 }, (_, i) => {
    const th = (i / 18) * Math.PI * 2;
    return { x: 1180 * Math.cos(th), y: 760 * Math.sin(th) };
  });
  return build(seed, ring);
}

/** The centre line at arc length `s` (wraps). */
export function pointAt(t: Track, s: number): { x: number; y: number; a: number; k: number } {
  const f = wrap(s, t.length) / t.step;
  const i = Math.floor(f) % t.n;
  const j = (i + 1) % t.n;
  const u = f - Math.floor(f);
  return {
    x: t.x[i]! + (t.x[j]! - t.x[i]!) * u,
    y: t.y[i]! + (t.y[j]! - t.y[i]!) * u,
    a: t.a[i]! + angleDiff(t.a[i]!, t.a[j]!) * u,
    k: t.k[i]! + (t.k[j]! - t.k[i]!) * u,
  };
}

/** True when arc length `s` is in a tarmac section. */
export function isTarmac(t: Track, s: number): boolean {
  const v = wrap(s, t.length);
  for (const [from, to] of t.tarmac) {
    if ((v >= from && v < to) || (v + t.length >= from && v + t.length < to)) return true;
  }
  return false;
}

export function blank(): Near {
  return { s: 0, x: 0, y: 0, a: 0, k: 0, off: 0 };
}

/** The nearest point on the centre line to (x, y). */
export function nearest(t: Track, x: number, y: number, out: Near = blank()): Near {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < t.n; i++) {
    const dx = t.x[i]! - x;
    const dy = t.y[i]! - y;
    const d = dx * dx + dy * dy;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  // Project onto the two segments around the nearest sample.
  let bs = best * t.step;
  let qx0 = t.x[best]!;
  let qy0 = t.y[best]!;
  bd = Infinity;
  for (const j of [(best + t.n - 1) % t.n, best]) {
    const k = (j + 1) % t.n;
    const ex = t.x[k]! - t.x[j]!;
    const ey = t.y[k]! - t.y[j]!;
    const u = Math.max(0, Math.min(1, ((x - t.x[j]!) * ex + (y - t.y[j]!) * ey) / (ex * ex + ey * ey)));
    const qx = t.x[j]! + ex * u;
    const qy = t.y[j]! + ey * u;
    const d = (x - qx) ** 2 + (y - qy) ** 2;
    if (d < bd) {
      bd = d;
      bs = (j + u) * t.step;
      qx0 = qx;
      qy0 = qy;
    }
  }
  const p = pointAt(t, bs);
  out.s = wrap(bs, t.length);
  out.x = qx0;
  out.y = qy0;
  out.a = p.a;
  out.k = p.k;
  out.off = (x - qx0) * -Math.sin(p.a) + (y - qy0) * Math.cos(p.a);
  return out;
}

/** How far along the lap (0..length) the point on the ground nearest (x, y) is. */
export function progressAt(t: Track, x: number, y: number): number {
  return nearest(t, x, y).s;
}

export function surfaceOf(t: Track, near: Near): Surface {
  if (Math.abs(near.off) > HALF) return 'grass';
  return isTarmac(t, near.s) ? 'tarmac' : 'gravel';
}

/**
 * Keeps a body inside the forest wall: past LIMIT it is put back on the wall. Returns the unit
 * normal pointing back into the stage when it had to, else null.
 */
export function confine(near: Near, body: { x: number; y: number }): { nx: number; ny: number } | null {
  if (Math.abs(near.off) <= LIMIT) return null;
  const side = Math.sign(near.off);
  // The right-hand normal of the road is (-sin a, cos a); the way back in is against `side`.
  const nx = Math.sin(near.a) * side;
  const ny = -Math.cos(near.a) * side;
  const push = Math.abs(near.off) - LIMIT;
  body.x += nx * push;
  body.y += ny * push;
  return { nx, ny };
}
