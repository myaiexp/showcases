// The terrain: a Float32Array heightfield on square cells, seeded from Pts Noise, resampled on resize, sculpted by a brush
import { Noise } from 'pts';

/** Field units: 0 is the deepest seabed, 1 is 1000 m above it. */
export const METRES = 1000;
export const H_MAX = 1.25;

export interface Field {
  cols: number;
  rows: number;
  /** Node spacing in px, the same in x and y. */
  cell: number;
  data: Float32Array;
}

export interface GridSpec {
  cols: number;
  rows: number;
  cell: number;
}

/**
 * The square-cell grid that covers a w x h area with about `budget` nodes. Solves
 * (w/c + 1)(h/c + 1) = budget for the cell size c, then rounds the counts up so the grid
 * covers the whole area (the map clips the overhang).
 */
export function gridFor(w: number, h: number, budget: number): GridSpec {
  const b = Math.max(16, budget);
  const u = (-(w + h) + Math.sqrt((w + h) ** 2 + 4 * w * h * (b - 1))) / (2 * w * h);
  const cell = Math.max(1, 1 / u);
  return { cols: Math.ceil(w / cell) + 1, rows: Math.ceil(h / cell) + 1, cell };
}

export function blankField(g: GridSpec): Field {
  return { cols: g.cols, rows: g.rows, cell: g.cell, data: new Float32Array(g.cols * g.rows) };
}

const clamp = (v: number): number => (v < 0 ? 0 : v > H_MAX ? H_MAX : v);

/** Summed octaves of Perlin noise (each octave its own seeded Noise, so nothing page-wide is touched) with a soft massif falloff. */
export function seedField(f: Field, seed: number): void {
  const octaves = [0, 1, 2, 3].map((o) => new Noise().seed(seed * 7 + o * 131 + 1));
  const ox = ((seed * 37.7) % 50) + 10;
  const oy = ((seed * 91.3) % 50) + 10;
  const aspect = (f.cols - 1) / (f.rows - 1);
  for (let j = 0; j < f.rows; j++) {
    const v = j / (f.rows - 1);
    for (let i = 0; i < f.cols; i++) {
      const u = i / (f.cols - 1);
      let sum = 0;
      let amp = 1;
      let norm = 0;
      let freq = 1.7;
      for (const n of octaves) {
        // noise2D is about -1..1; the sum is mapped to 0..1 below
        sum += amp * n.initNoise(ox + u * freq * aspect, oy + v * freq).noise2D();
        norm += amp;
        amp *= 0.5;
        freq *= 2.05;
      }
      const r = Math.hypot((u - 0.5) * 1.3, (v - 0.5) * 1.3);
      f.data[j * f.cols + i] = clamp(0.5 + (sum / norm) * 1.25 - 0.4 * r * r);
    }
  }
}

/** Bilinear sample at fractional node coordinates (clamped to the field). */
export function sampleAt(f: Field, x: number, y: number): number {
  const fx = Math.min(f.cols - 1, Math.max(0, x));
  const fy = Math.min(f.rows - 1, Math.max(0, y));
  const i = Math.min(f.cols - 2, Math.floor(fx));
  const j = Math.min(f.rows - 2, Math.floor(fy));
  const tx = fx - i;
  const ty = fy - j;
  const k = j * f.cols + i;
  const d = f.data;
  const top = d[k]! + (d[k + 1]! - d[k]!) * tx;
  const bot = d[k + f.cols]! + (d[k + f.cols + 1]! - d[k + f.cols]!) * tx;
  return top + (bot - top) * ty;
}

/** The same terrain on a new grid: each new node samples the old field at the same fraction of the map, so sculpting survives a resize. */
export function resampleField(src: Field, g: GridSpec): Field {
  const out = blankField(g);
  const sx = (src.cols - 1) / Math.max(1, g.cols - 1);
  const sy = (src.rows - 1) / Math.max(1, g.rows - 1);
  for (let j = 0; j < g.rows; j++) {
    for (let i = 0; i < g.cols; i++) out.data[j * g.cols + i] = sampleAt(src, i * sx, j * sy);
  }
  return out;
}

/**
 * Raises (amount > 0) or lowers a soft gaussian dome centred on node coordinates (cx, cy).
 * Only the nodes within 2.4 sigma are touched. Returns how many nodes changed.
 */
export function stamp(f: Field, cx: number, cy: number, sigma: number, amount: number): number {
  const reach = Math.ceil(sigma * 2.4);
  const i0 = Math.max(0, Math.floor(cx - reach));
  const i1 = Math.min(f.cols - 1, Math.ceil(cx + reach));
  const j0 = Math.max(0, Math.floor(cy - reach));
  const j1 = Math.min(f.rows - 1, Math.ceil(cy + reach));
  const k = 1 / (2 * sigma * sigma);
  let n = 0;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const d2 = (i - cx) ** 2 + (j - cy) ** 2;
      if (d2 > reach * reach) continue;
      const idx = j * f.cols + i;
      f.data[idx] = clamp(f.data[idx]! + amount * Math.exp(-d2 * k));
      n++;
    }
  }
  return n;
}

export interface Peak {
  /** Node coordinates. */
  x: number;
  y: number;
  h: number;
}

/**
 * Local maxima above `floor`: a node that is the highest in a (2r+1)-square window, so ripples
 * on a slope are not peaks. Highest first, at most `max`.
 */
export function findPeaks(f: Field, floor: number, max: number, r = 3): Peak[] {
  const out: Peak[] = [];
  const { cols, rows, data } = f;
  for (let j = r; j < rows - r; j++) {
    for (let i = r; i < cols - r; i++) {
      const h = data[j * cols + i]!;
      if (h < floor) continue;
      let top = true;
      for (let dj = -r; dj <= r && top; dj++) {
        for (let di = -r; di <= r; di++) {
          if ((di || dj) && data[(j + dj) * cols + i + di]! >= h) {
            top = false;
            break;
          }
        }
      }
      if (top) out.push({ x: i, y: j, h });
    }
  }
  return out.sort((a, b) => b.h - a.h).slice(0, max);
}
