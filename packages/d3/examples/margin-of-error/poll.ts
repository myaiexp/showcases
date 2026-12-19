// Margin of Error model: a seeded city, polls, 95% intervals, dot-plot bins
import * as d3 from 'd3';

export const CITY_SIZE = 10_000;
/** The normal quantile that leaves 2.5% in each tail. */
export const Z95 = 1.96;

/** One stored poll: its result and 95% interval, as shares of the city. */
export interface PollResult {
  id: number;
  n: number;
  p: number;
  lo: number;
  hi: number;
}

/** A fresh poll: the result plus which voters were asked (for the flash). */
export interface Poll {
  n: number;
  p: number;
  lo: number;
  hi: number;
  sample: Int32Array;
}

export interface DotStack {
  /** Polls per bin. */
  counts: number[];
  /** One entry per poll: its index in the input, its bin and its row from the bottom of the stack. */
  dots: { index: number; bin: number; row: number }[];
  maxStack: number;
}

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Voters sit on a square grid of this many columns. */
export const citySide = (size: number): number => Math.ceil(Math.sqrt(size));

/**
 * Voters ranked by a smooth made-up "leaning" field (three waves plus noise), most in favour
 * first, so the city has neighbourhoods that lean together. The share only chooses where to cut.
 */
export function cityRanks(size: number, seed: number): Uint32Array {
  const rand = d3.randomLcg(seed);
  const side = citySide(size);
  const waves = d3.range(3).map(() => {
    const angle = rand() * Math.PI;
    const turns = (1.2 + rand() * 2.2) * 2 * Math.PI;
    return { kx: Math.cos(angle) * turns, ky: Math.sin(angle) * turns, phase: rand() * 2 * Math.PI };
  });
  const score = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    const x = (i % side) / side;
    const y = Math.floor(i / side) / side;
    let s = (rand() - 0.5) * 1.1;
    for (const w of waves) s += Math.sin(w.kx * x + w.ky * y + w.phase);
    score[i] = s;
  }
  return Uint32Array.from(d3.range(size)).sort((a, b) => (score[b] ?? 0) - (score[a] ?? 0));
}

/** 1 for a voter in favour: exactly round(size × share) of them, the top of the ranking. */
export function cityFromRanks(ranks: Uint32Array, share: number): Uint8Array {
  const city = new Uint8Array(ranks.length);
  const yes = Math.round(ranks.length * clamp(share, 0, 1));
  for (let k = 0; k < yes; k++) city[ranks[k] ?? 0] = 1;
  return city;
}

export const makeCity = (size: number, share: number, seed: number): Uint8Array =>
  cityFromRanks(cityRanks(size, seed), share);

/** The city's true share in favour. */
export const shareOf = (city: Uint8Array): number => d3.sum(city) / Math.max(1, city.length);

/**
 * Half-width of the 95% interval for a result `p` from `n` voters drawn without replacement from a
 * city of `size`: the usual margin times the finite-population correction √((N−n)/(N−1)).
 */
export const marginOfError = (p: number, n: number, size: number = CITY_SIZE): number =>
  Z95 * Math.sqrt((p * (1 - p)) / n) * Math.sqrt(Math.max(0, size - n) / Math.max(1, size - 1));

/** Asks `n` distinct voters (Floyd's sampling: n draws, no list of the city) and reports the result. */
export function poll(city: Uint8Array, n: number, rand: () => number): Poll {
  const size = city.length;
  const k = clamp(Math.round(n), 1, size);
  const sample = new Int32Array(k);
  const seen = new Set<number>();
  let c = 0;
  for (let j = size - k; j < size; j++) {
    const t = Math.floor(rand() * (j + 1));
    const pick = seen.has(t) ? j : t;
    seen.add(pick);
    sample[c++] = pick;
  }
  let yes = 0;
  for (const i of sample) yes += city[i] ?? 0;
  const p = yes / k;
  const m = marginOfError(p, k);
  return { n: k, p, lo: p - m, hi: p + m, sample };
}

/** Did the interval miss the truth? */
export const isMiss = (r: { lo: number; hi: number }, truth: number): boolean => truth < r.lo || truth > r.hi;

/** Appends a poll and drops the oldest ones beyond `cap`. */
export function addPoll(list: PollResult[], result: PollResult, cap: number): void {
  list.push(result);
  while (list.length > cap) list.shift();
}

/** Mean and standard deviation of the poll results (undefined below two polls). */
export function summary(values: readonly number[]): { mean: number; sd: number } | null {
  const mean = d3.mean(values);
  const sd = d3.deviation(values);
  return mean === undefined || sd === undefined ? null : { mean, sd };
}

/**
 * Dot-plot stacks: poll results binned in `width`-wide bins over [lo, hi] (results beyond an end
 * count in the end bin), each poll one dot, stacked in arrival order from the bottom.
 */
export function stackDots(values: readonly number[], lo: number, hi: number, width: number): DotStack {
  const bins = Math.max(1, Math.round((hi - lo) / width));
  const thresholds = d3.range(1, bins).map((k) => lo + k * width);
  const top = hi - width * 1e-6;
  const grouped = d3
    .bin<number, number>()
    .domain([lo, hi])
    .thresholds(thresholds)
    .value((i) => clamp(values[i] ?? lo, lo, top))(d3.range(values.length));
  const counts = grouped.map((b) => b.length);
  const dots: DotStack['dots'] = [];
  grouped.forEach((b, bin) => b.forEach((index, row) => dots.push({ index, bin, row })));
  return { counts, dots, maxStack: d3.max(counts) ?? 0 };
}

const SIZE_SCALE = d3.scaleLog().domain([10, 2000]).range([0, 1]);

/** Slider position 0..1 (log scale) to a sample size from 10 to 2,000, rounded to a tidy step. */
export function sampleSize(t: number): number {
  const raw = SIZE_SCALE.invert(clamp(t, 0, 1));
  const step = raw < 100 ? 5 : raw < 1000 ? 10 : 50;
  return clamp(Math.round(raw / step) * step, 10, 2000);
}

/** Inverse of `sampleSize`. */
export const sizePosition = (n: number): number => SIZE_SCALE(clamp(n, 10, 2000));
