// Six outlines resampled to 96 points in a unit box, and a smooth deformation by eight handles
import type { Pt } from './pour.ts';

export const N = 96;
export const HANDLES = 8;
const STEP = N / HANDLES;

export type ShapeName = 'heart' | 'teardrop' | 'bottle' | 'crescent' | 'keyhole' | 'wave';
export const ORDER: ShapeName[] = ['heart', 'teardrop', 'bottle', 'crescent', 'keyhole', 'wave'];

const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 40): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

function chaikin(pts: Pt[], rounds: number): Pt[] {
  let p = pts;
  for (let r = 0; r < rounds; r++) {
    const q: Pt[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i]!;
      const b = p[(i + 1) % p.length]!;
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
}

const D = Math.PI / 180;

const RAW: Record<ShapeName, () => Pt[]> = {
  heart: () =>
    Array.from({ length: 200 }, (_, i) => {
      const t = (i / 200) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [x, -y];
    }),
  teardrop: () =>
    Array.from({ length: 200 }, (_, i) => {
      const t = (i / 200) * Math.PI * 2;
      return [Math.sin(t) * Math.sin(t / 2) ** 0.9 * 0.85, -Math.cos(t)];
    }),
  bottle: () =>
    chaikin(
      [[-0.22, 0], [0.22, 0], [0.22, 0.13], [0.17, 0.17], [0.17, 0.62], [0.2, 0.75], [0.32, 0.86], [0.5, 0.97], [0.6, 1.12],
        [0.6, 2.0], [0.57, 2.14], [0.44, 2.22], [-0.44, 2.22], [-0.57, 2.14], [-0.6, 2.0], [-0.6, 1.12], [-0.5, 0.97],
        [-0.32, 0.86], [-0.2, 0.75], [-0.17, 0.62], [-0.17, 0.17], [-0.22, 0.13]],
      2,
    ),
  // Opening up and a little to the right, so rows near the top cross both horns.
  crescent: () => {
    const raw = [...arc(0, 0, 1, -54 * D, -306 * D, 90), ...arc(0.45, 0, 0.82, 80.2 * D, 279.8 * D, 90)];
    const turn = -105 * D;
    return raw.map(([x, y]) => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]);
  },
  keyhole: () => [...arc(0.5, 0.33, 0.3, 60 * D, -240 * D, 80), [0.28, 1], [0.72, 1]],
  wave: () => {
    const top = Array.from({ length: 80 }, (_, i): Pt => [i / 79, 0.2 + 0.13 * Math.sin((i / 79) * Math.PI * 4)]);
    const bottom = top.map(([x, y]): Pt => [x, y + 0.34]).reverse();
    return [...top, ...bottom];
  },
};

/** Equal arc-length samples of a closed polyline. */
function resample(pts: Pt[], n: number): Pt[] {
  const len: number[] = [0];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    len.push(len[i]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = len[pts.length]!;
  const out: Pt[] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total;
    while (len[j + 1]! < d) j++;
    const a = pts[j]!;
    const b = pts[(j + 1) % pts.length]!;
    const t = (d - len[j]!) / Math.max(1e-9, len[j + 1]! - len[j]!);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

/** Centres a polygon in the unit box (longest side 1), orients it one way and starts it at its top. */
function normalise(poly: Pt[]): Pt[] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const s = 1 / Math.max(x1 - x0, y1 - y0);
  let out = poly.map(([x, y]): Pt => [0.5 + (x - (x0 + x1) / 2) * s, 0.5 + (y - (y0 + y1) / 2) * s]);
  let area = 0;
  out.forEach(([x, y], i) => {
    const [bx, by] = out[(i + 1) % out.length]!;
    area += x * by - bx * y;
  });
  if (area < 0) out = out.reverse();
  let top = 0;
  out.forEach((p, i) => {
    if (p[1] < out[top]![1] - 1e-9) top = i;
  });
  return [...out.slice(top), ...out.slice(0, top)];
}

export const SHAPES = Object.fromEntries(ORDER.map((k) => [k, normalise(resample(RAW[k](), N))])) as Record<ShapeName, Pt[]>;

const weights = new WeakMap<Pt[], number[][]>();
const SIGMA = 0.2;

function weightsOf(base: Pt[]): number[][] {
  let w = weights.get(base);
  if (!w) {
    w = base.map(([x, y]) =>
      Array.from({ length: HANDLES }, (_, h) => {
        const [hx, hy] = base[h * STEP]!;
        return Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (2 * SIGMA * SIGMA));
      }),
    );
    weights.set(base, w);
  }
  return w;
}

/** The base outline pushed by the eight handle offsets (unit coordinates), smoothly. */
export function deform(base: Pt[], offsets: Pt[]): Pt[] {
  const w = weightsOf(base);
  return base.map(([x, y], i) => {
    let dx = 0;
    let dy = 0;
    let sum = 0;
    for (let h = 0; h < HANDLES; h++) {
      const k = w[i]![h]!;
      sum += k;
      dx += k * offsets[h]![0];
      dy += k * offsets[h]![1];
    }
    const norm = Math.max(1, sum);
    return [x + dx / norm, y + dy / norm];
  });
}

/** Where handle `h` sits on a deformed outline. */
export const handleAt = (poly: Pt[], h: number): Pt => poly[h * STEP]!;

/**
 * Offsets that put handle `h` at `target`, the others kept: the deformation is not exactly linear
 * (it divides by the weight sum), so a few correction steps.
 */
export function dragHandle(base: Pt[], offsets: Pt[], h: number, target: Pt): Pt[] {
  const next = offsets.map((o): Pt => [o[0], o[1]]);
  for (let i = 0; i < 4; i++) {
    const at = handleAt(deform(base, next), h);
    next[h]![0] += target[0] - at[0];
    next[h]![1] += target[1] - at[1];
  }
  return next;
}

export const lerpPoly = (a: Pt[], b: Pt[], t: number): Pt[] =>
  a.map(([x, y], i): Pt => [x + (b[i]![0] - x) * t, y + (b[i]![1] - y) * t]);

export const noOffsets = (): Pt[] => Array.from({ length: HANDLES }, (): Pt => [0, 0]);
