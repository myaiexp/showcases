// Outbreak Town: palette, district names and the copy that follows the run
import * as d3 from 'd3';
import type { Phase } from './run.ts';
import { type Counts, herdThreshold } from './sir.ts';

export const SEED = 1001;
export const DAY_MS = 350;
export const DEFAULT_R0 = 3.4;
export const DEFAULT_COVERAGE = 0.4;

/** Susceptible, infectious, recovered, vaccinated. */
export const COLORS = ['#8a9bb4', '#ff5d4a', '#3fc5a5', '#f2bd4b'] as const;
export const LABELS = ['Susceptible', 'Infectious', 'Recovered', 'Vaccinated'] as const;
export const HOOD_NAMES = ['Millbrook', 'Harbour', 'Eastfield', 'Old Town', 'Hillside', 'Riverside'];

export type TapMode = 'vaccinate' | 'infect';

const pct = d3.format('.0%');

export const TITLE = 'Outbreak Town';

export function hintFor(phase: Phase, mode: TapMode): string {
  if (phase === 'running') return 'Tap an unvaccinated person to infect them too.';
  if (phase === 'done') return 'Reset to run it again with the same people vaccinated.';
  return mode === 'vaccinate'
    ? 'Tap a person to vaccinate them (tap again to undo). The slider picks a random share.'
    : 'Tap a person to make them patient zero and start the outbreak there.';
}

export interface Facts {
  phase: Phase;
  counts: Counts;
  n: number;
  r0: number;
  coverage: number;
  day: number;
}

/** The sentence under the title: what is set up, what is happening, how it ended. */
export function sentence(f: Facts): string {
  const thr = herdThreshold(f.r0);
  const ill = f.counts[2] + f.counts[1];
  const r0 = f.r0.toFixed(1);
  if (f.phase === 'idle') {
    const need = thr > 0 ? `once ${pct(thr)} of a town are immune, an outbreak can no longer spread` : 'each case passes it to fewer than one other, so it fades on its own';
    return `At R\u2080 ${r0}, ${need}. ${pct(f.coverage)} of this town is vaccinated. Start an outbreak and watch the numbers.`;
  }
  if (f.phase === 'running') {
    return `Day ${f.day}: ${f.counts[1]} infectious, ${f.counts[2]} recovered, ${f.counts[0]} still susceptible.`;
  }
  const share = pct(ill / f.n);
  if (thr === 0) return `At R\u2080 ${r0} each case infects fewer than one other, so it faded by itself: ${ill} people (${share}) fell ill.`;
  if (f.coverage >= thr) {
    return ill > f.n * 0.25
      ? `${pct(f.coverage)} vaccinated is above the ${pct(thr)} threshold, yet ${ill} people (${share}) fell ill: the unvaccinated clustered together.`
      : `Herd immunity held. ${pct(f.coverage)} vaccinated beat the ${pct(thr)} threshold for R\u2080 ${r0}, so only ${ill} people (${share}) fell ill.`;
  }
  return ill < f.n * 0.05
    ? `${pct(f.coverage)} vaccinated is under the ${pct(thr)} threshold, but this one fizzled out on luck: ${ill} fell ill. Try again.`
    : `${pct(f.coverage)} vaccinated fell short of the ${pct(thr)} threshold for R\u2080 ${r0}: ${ill} people (${share}) fell ill.`;
}

/** One short line for the card. */
export function cardLine(f: Facts): string {
  const thr = herdThreshold(f.r0);
  if (f.phase === 'running') return `${pct(f.coverage)} vaccinated \u00b7 day ${f.day} \u00b7 ${f.counts[1]} ill now`;
  const ill = f.counts[2] + f.counts[1];
  if (f.phase === 'done') return `${pct(f.coverage)} vaccinated: ${ill} fell ill. ${f.coverage >= thr ? 'Herd immunity held.' : 'Too few vaccinated.'}`;
  return `${pct(f.coverage)} vaccinated, threshold ${pct(thr)}`;
}
