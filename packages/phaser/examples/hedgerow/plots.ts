// Hedgerow's plots: how much of the path each plot's range circle covers, and which free plot is best
import type { Pt } from './garden.ts';

/** Path length (px) inside `range` of `plot`, from path points `step` px apart. */
export function coverage(plot: Pt, range: number, samples: Pt[], step = 1): number {
  const r2 = range * range;
  let n = 0;
  for (const p of samples) if ((p.x - plot.x) ** 2 + (p.y - plot.y) ** 2 <= r2) n++;
  return n * step;
}

/** Coverage of every plot for one range. */
export const coverages = (plots: Pt[], range: number, samples: Pt[], step = 1): number[] =>
  plots.map((p) => coverage(p, range, samples, step));

/** Plot indices from most to least path covered (ties keep plot order). */
export function rank(plots: Pt[], range: number, samples: Pt[], step = 1): number[] {
  const c = coverages(plots, range, samples, step);
  return plots.map((_, i) => i).sort((a, b) => c[b]! - c[a]! || a - b);
}

/** The best plot in `free` (indices), or -1 when none is left. */
export function bestFree(free: number[], cov: number[]): number {
  let best = -1;
  for (const i of free) if (best < 0 || cov[i]! > cov[best]!) best = i;
  return best;
}
