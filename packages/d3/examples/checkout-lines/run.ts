// One simulated afternoon: both shops from one arrival list, with what the views need precomputed
import * as d3 from 'd3';
import { arrivals, peakOccupancy, peakWaiting, rateFor, simulate, type Arrivals, type Mode, type Served } from './queue.ts';

/** The afternoon simulated, in minutes. */
export const HORIZON = 240;
/** Minutes a customer is still drawn after finishing (walking out); the floor's exit takes this long. */
export const EXIT_TAIL = 0.7;
/** The rolling mean averages the waits of customers who began service in this many minutes. */
export const WINDOW = 20;
/** A long wait, in minutes: dots turn pink in the queue and the sentence counts them. */
export const LONG_WAIT = 10;
export const BINS = 12;

export interface Params {
  tills: number;
  rho: number;
  seed: number;
}

export interface ShopRun {
  served: Served;
  /** Rolling mean wait at each whole minute (NaN before anyone has started). */
  rolling: number[];
  occupancy: number;
  waiting: number;
}

export interface Run {
  params: Params;
  a: Arrivals;
  /** Playback length: the last customer out, in minutes. */
  length: number;
  shops: Record<Mode, ShopRun>;
  /** Shared by both shops so the comparison is honest. */
  domains: { mean: number; cap: number; count: number };
}

export function rolling(s: Served, length: number): number[] {
  const out: number[] = [];
  for (let g = 0; g <= length; g++) {
    let sum = 0;
    let n = 0;
    for (let i = 0; i < s.start.length; i++) {
      const st = s.start[i] ?? 0;
      if (st <= g && st > g - WINDOW) {
        sum += s.wait[i] ?? 0;
        n++;
      }
    }
    out.push(n ? sum / n : Number.NaN);
  }
  return out;
}

/** The waits of everyone whose service has begun by `t`. */
export function waitsSoFar(s: Served, t: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < s.start.length; i++) if ((s.start[i] ?? 0) <= t) out.push(s.wait[i] ?? 0);
  return out;
}

/** The count of waits in `BINS` equal bins over 0..cap (the last bin takes everything longer). */
export function binWaits(waits: number[], cap: number): d3.Bin<number, number>[] {
  const thresholds = d3.range(1, BINS).map((k) => (k * cap) / BINS);
  return d3.bin<number, number>().domain([0, cap]).thresholds(thresholds)(waits.map((w) => Math.min(w, cap - 1e-6)));
}

export function buildRun(params: Params): Run {
  const a = arrivals(params.seed, rateFor(params.rho, params.tills), HORIZON);
  const build = (mode: Mode): Omit<ShopRun, 'rolling'> => {
    const served = simulate(a, params.tills, mode);
    return { served, occupancy: peakOccupancy(a, served, EXIT_TAIL), waiting: peakWaiting(a, served, mode) };
  };
  const snake = build('snake');
  const lines = build('lines');
  const length = Math.ceil(Math.max(d3.max(snake.served.end) ?? 0, d3.max(lines.served.end) ?? 0, HORIZON) + 1);
  const shops = {
    snake: { ...snake, rolling: rolling(snake.served, length) },
    lines: { ...lines, rolling: rolling(lines.served, length) },
  };
  const everyWait = [...snake.served.wait, ...lines.served.wait];
  const p98 = d3.quantile(everyWait, 0.98) ?? 0;
  const cap = Math.max(12, Math.ceil(p98 / 6) * 6);
  const count = Math.max(
    4,
    ...(['snake', 'lines'] as const).map((m) => d3.max(binWaits(shops[m].served.wait, cap), (b) => b.length) ?? 0),
  );
  const mean = Math.max(3, d3.max([...shops.snake.rolling, ...shops.lines.rolling]) ?? 0);
  return { params, a, length, shops, domains: { mean: mean * 1.08, cap, count: count * 1.06 } };
}

export interface SoFar {
  n: number;
  mean: number;
  /** How many waited more than LONG_WAIT minutes. */
  over: number;
}

export function soFar(s: Served, t: number): SoFar {
  let n = 0;
  let sum = 0;
  let over = 0;
  for (let i = 0; i < s.start.length; i++) {
    if ((s.start[i] ?? 0) > t) continue;
    const w = s.wait[i] ?? 0;
    n++;
    sum += w;
    if (w > LONG_WAIT) over++;
  }
  return { n, mean: n ? sum / n : 0, over };
}
