// Seeded sample numbers, so every AG Charts card draws the same data
//
// Only number generators live here. Each example writes its own field names, categories and
// record shape in its main.ts (or a data.ts beside it), since that is what it teaches.
import { seeded } from '@/random.ts';

export { seeded };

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

/** A normally distributed sample (Box–Muller) from a seeded source. */
export function normal(rand: () => number, mean = 0, sd = 1): number {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** `n` Dates, one per day from `start` (UTC midnight). */
export function days(n: number, start = '2026-01-01'): Date[] {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(t0 + i * 86_400_000));
}
