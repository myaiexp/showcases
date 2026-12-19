// The checkout model: seeded arrivals, and a discrete-event run of a line per till against one snake queue
import * as d3 from 'd3';

export type Mode = 'lines' | 'snake';

/** Minutes a basket takes at the till, on average. Utilisation ρ = arrival rate × this ÷ tills. */
export const MEAN_SERVICE = 2.5;
/** The log-normal spread of basket times: a few big baskets, many small ones. */
const SPREAD = 0.8;

export interface Arrivals {
  /** Arrival times in simulated minutes, ascending. */
  at: number[];
  /** What each customer's basket takes at a till, in minutes. */
  service: number[];
}

export interface Served {
  start: number[];
  end: number[];
  till: number[];
  wait: number[];
}

/** The arrival rate (customers a minute) that keeps `tills` tills `rho` busy. */
export function rateFor(rho: number, tills: number): number {
  return (rho * tills) / MEAN_SERVICE;
}

/**
 * Exponential gaps at `rate` a minute until `minutes` have passed, and a log-normal basket time for
 * each. The gaps are drawn at unit rate and scaled, so one seed gives the same customers at every
 * rate, only closer together: busier afternoons are the same crowd arriving faster.
 */
export function arrivals(seed: number, rate: number, minutes: number): Arrivals {
  const gap = d3.randomExponential.source(d3.randomLcg(seed))(1);
  const mu = Math.log(MEAN_SERVICE) - (SPREAD * SPREAD) / 2;
  const basket = d3.randomLogNormal.source(d3.randomLcg(seed * 7919 + 13))(mu, SPREAD);
  const at: number[] = [];
  const service: number[] = [];
  let clock = 0;
  for (;;) {
    clock += gap() / rate;
    if (clock > minutes) break;
    at.push(clock);
    service.push(basket());
  }
  return { at, service };
}

/**
 * Serves the customers in arrival order. 'lines': each joins the till with the fewest people
 * (waiting and being served) when they arrive, ties to the lowest till, and never switches.
 * 'snake': one queue, so each takes whichever till frees up first.
 */
export function simulate(a: Arrivals, tills: number, mode: Mode): Served {
  const n = a.at.length;
  const out: Served = { start: [], end: [], till: [], wait: [] };
  const free = new Array<number>(tills).fill(0);
  const ends: number[][] = Array.from({ length: tills }, () => []);
  const gone = new Array<number>(tills).fill(0);
  for (let i = 0; i < n; i++) {
    const at = a.at[i] ?? 0;
    let pick = 0;
    if (mode === 'lines') {
      let fewest = Infinity;
      for (let j = 0; j < tills; j++) {
        const list = ends[j] ?? [];
        while ((gone[j] ?? 0) < list.length && (list[gone[j] ?? 0] ?? 0) <= at) gone[j] = (gone[j] ?? 0) + 1;
        const people = list.length - (gone[j] ?? 0);
        if (people < fewest) {
          fewest = people;
          pick = j;
        }
      }
    } else {
      for (let j = 1; j < tills; j++) if ((free[j] ?? 0) < (free[pick] ?? 0)) pick = j;
    }
    const start = Math.max(at, free[pick] ?? 0);
    const end = start + (a.service[i] ?? 0);
    free[pick] = end;
    ends[pick]?.push(end);
    out.start.push(start);
    out.end.push(end);
    out.till.push(pick);
    out.wait.push(start - at);
  }
  return out;
}

/** The mean wait of everyone whose service has begun by `t` (all of them without `t`). */
export function meanWait(s: Served, t = Infinity): number {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < s.wait.length; i++) {
    if ((s.start[i] ?? 0) <= t) {
      sum += s.wait[i] ?? 0;
      n++;
    }
  }
  return n ? sum / n : 0;
}

/**
 * The expected mean wait of both shops at each utilisation, for the chart of how waits rise near full:
 * the mean over every seed in `seeds` of one afternoon of `minutes` that starts with an empty shop
 * (a single afternoon is one noisy sample of this).
 */
export function waitCurve(tills: number, seeds: number[], minutes: number, rhos: number[]) {
  return rhos.map((rho) => {
    let snake = 0;
    let lines = 0;
    for (const seed of seeds) {
      const a = arrivals(seed, rateFor(rho, tills), minutes);
      snake += meanWait(simulate(a, tills, 'snake'));
      lines += meanWait(simulate(a, tills, 'lines'));
    }
    return { rho, snake: snake / seeds.length, lines: lines / seeds.length };
  });
}

/** The most customers in the shop at once, counting each for `tail` minutes after they finish. */
export function peakOccupancy(a: Arrivals, s: Served, tail: number): number {
  const leaves = s.end.map((e) => e + tail).sort(d3.ascending);
  let peak = 0;
  let gone = 0;
  for (let i = 0; i < a.at.length; i++) {
    while (gone < leaves.length && (leaves[gone] ?? 0) <= (a.at[i] ?? 0)) gone++;
    peak = Math.max(peak, i + 1 - gone);
  }
  return peak;
}

/** The longest stretch of waiting customers a queue ever holds (the longest single line in 'lines'). */
export function peakWaiting(a: Arrivals, s: Served, mode: Mode): number {
  let peak = 0;
  for (let i = 0; i < a.at.length; i++) {
    let ahead = 0;
    for (let j = i - 1; j >= 0; j--) {
      if (mode === 'lines' && s.till[j] !== s.till[i]) continue;
      if ((s.start[j] ?? 0) > (a.at[i] ?? 0)) ahead++;
      else if (mode === 'snake' || s.till[j] === s.till[i]) break;
    }
    peak = Math.max(peak, ahead + ((s.start[i] ?? 0) > (a.at[i] ?? 0) ? 1 : 0));
  }
  return peak;
}
