// Palette Lab model: colour-vision simulation, contrast, lightness profile
import * as d3 from 'd3';

export type Vision = 'protan' | 'deutan' | 'tritan';
export const VISIONS: readonly Vision[] = ['protan', 'deutan', 'tritan'];
export type Rgb = [number, number, number];

type Row = readonly [number, number, number];
type Mat = readonly [Row, Row, Row];

/** Machado, Oliveira and Fernandes (2009) matrices at full severity, applied in linear RGB. */
const MATRIX: Record<Vision, Mat> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const toLinear = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (lin: number): number => {
  const c = Math.min(1, Math.max(0, lin));
  return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
};

/** How an sRGB colour (0-255 channels) looks to someone with the given colour-vision type. */
export function simulateRgb([r, g, b]: Rgb, kind: Vision): Rgb {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const m = MATRIX[kind];
  const row = (k: Row): number => toSrgb(k[0] * lr + k[1] * lg + k[2] * lb);
  return [row(m[0]), row(m[1]), row(m[2])];
}

/** The same for any CSS colour, as a hex string. */
export function simulate(color: string, kind: Vision): string {
  const c = d3.rgb(color);
  const [r, g, b] = simulateRgb([c.r, c.g, c.b], kind);
  return d3.rgb(r, g, b).formatHex();
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(color: string): number {
  const c = d3.rgb(color);
  return 0.2126 * toLinear(c.r) + 0.7152 * toLinear(c.g) + 0.0722 * toLinear(c.b);
}

/** WCAG contrast ratio of two colours, 1 to 21, whichever order they come in. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Lab L* (0-100) of `n` evenly spaced samples of an interpolator over [0, 1]. */
export function lightnessProfile(interpolator: (t: number) => string, n: number): number[] {
  return Array.from({ length: n }, (_, i) => d3.lab(interpolator(n < 2 ? 0 : i / (n - 1))).l);
}

export interface Note {
  level: 'ok' | 'warn';
  text: string;
  /** The stretch of the ramp (0 to 1) the warning is about. */
  span: [number, number] | null;
}

const near5 = (i: number, n: number): number => Math.round((i / (n - 1)) * 20) * 5;

/** Largest drop from a running peak when walking `v` in direction `sign`: its size, the peak index, the valley index. */
function worstReversal(v: number[], sign: 1 | -1): { size: number; peakAt: number; valleyAt: number; peak: number } {
  let peak = -Infinity;
  let peakAt = 0;
  let out = { size: 0, peakAt: 0, valleyAt: 0, peak: 0 };
  v.forEach((raw, i) => {
    const x = raw * sign;
    if (x > peak) [peak, peakAt] = [x, i];
    else if (peak - x > out.size) out = { size: peak - x, peakAt, valleyAt: i, peak };
  });
  return out;
}

/** Looks at one run of the profile (`lo`..`hi`) for a reversal or a flat stretch. */
function inspect(profile: number[], lo: number, hi: number, diverging: boolean): Note | null {
  const n = profile.length;
  const seg = profile.slice(lo, hi + 1);
  const m = seg.length;
  const first = seg[0] ?? 0;
  const last = seg[m - 1] ?? 0;
  const total = last - first;
  const sign = total >= 0 ? 1 : -1;
  const rev = worstReversal(seg, sign);
  if (rev.size > 3) {
    // Did the line overshoot both ends (a peak or valley in the middle) or fall back and carry on?
    const overshoot = rev.peak > Math.max(first * sign, last * sign) + 1;
    const peaks = overshoot ? sign > 0 : sign < 0;
    const f = (lo + rev.peakAt) / (n - 1);
    const where = f < 0.3 ? 'early on' : f > 0.7 ? 'late' : 'in the middle';
    return {
      level: 'warn',
      text: `Lightness ${peaks ? 'peaks' : 'dips'} ${where}: readers will see a false boundary near ${near5(lo + rev.peakAt, n)}%.`,
      span: [Math.max(0, f - 0.06), Math.min(1, (lo + rev.valleyAt) / (n - 1) + 0.04)],
    };
  }
  if (!diverging && Math.abs(total) < 8) {
    return { level: 'warn', text: 'Lightness hardly changes along this ramp: values will be told apart by hue alone, which is weak.', span: [0, 1] };
  }
  let best: [number, number] | null = null;
  for (let i = 0; i < m; i++) {
    for (let j = i + Math.ceil(0.3 * (m - 1)); j < m; j++) {
      const tol = Math.max(1.5, 0.08 * Math.abs(total) * ((j - i) / (m - 1)));
      if (Math.abs((seg[j] ?? 0) - (seg[i] ?? 0)) < tol && (!best || j - i > best[1] - best[0])) best = [i, j];
    }
  }
  if (best && (diverging || Math.abs(total) >= 10)) {
    const [a, b] = [lo + best[0], lo + best[1]];
    return {
      level: 'warn',
      text: `Lightness is flat between ${near5(a, n)}% and ${near5(b, n)}%: those values will be hard to tell apart.`,
      span: [a / (n - 1), b / (n - 1)],
    };
  }
  return null;
}

/** Reads a lightness profile and says what a reader would trip over, or that it is fine. */
export function diagnose(profile: number[], diverging = false): Note {
  const n = profile.length;
  if (n < 3) return { level: 'ok', text: '', span: null };
  const mid = Math.floor((n - 1) / 2);
  const runs: [number, number][] = diverging ? [[0, mid], [mid, n - 1]] : [[0, n - 1]];
  for (const [lo, hi] of runs) {
    const found = inspect(profile, lo, hi, diverging);
    if (found) return found;
  }
  const [a, b] = [Math.round(profile[0] ?? 0), Math.round(profile[n - 1] ?? 0)];
  const text = diverging
    ? 'Each side moves steadily away from the middle in lightness, so distance from the centre reads at a glance.'
    : `Lightness ${b >= a ? 'climbs' : 'falls'} steadily from ${a} to ${b}: each step along the ramp reads as a step in value.`;
  return { level: 'ok', text, span: null };
}
