// Seeded sample numbers, so every billboard.js card draws the same data
//
// Only number generators live here. Each example writes its own series names, labels and
// shape of data (columns, rows, json) in its main.ts, since that is what it teaches.

/** A seeded random source in [0, 1) (mulberry32): the same seed gives the same numbers. */
export function seeded(seed = 1): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` whole numbers in [min, max]. */
export function randInts(n: number, min: number, max: number, seed = 1): number[] {
  const rand = seeded(seed);
  return Array.from({ length: n }, () => Math.round(min + rand() * (max - min)));
}

/** A random walk of `n` values from `start`, each step within ±`step`, never under `floor`. */
export function walk(n: number, start: number, step: number, seed = 1, floor = 0): number[] {
  const rand = seeded(seed);
  const out: number[] = [];
  let v = start;
  for (let i = 0; i < n; i++) {
    out.push(Math.round(v * 10) / 10);
    v = Math.max(floor, v + (rand() * 2 - 1) * step);
  }
  return out;
}

/** `n` ISO dates (YYYY-MM-DD), one per day from `start`. */
export function days(n: number, start = '2026-01-01'): string[] {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(t0 + i * 86_400_000).toISOString().slice(0, 10));
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
