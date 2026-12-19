// Election model: district results, totals, Gallagher index, divider moves
import * as d3 from 'd3';
import { apportion, type Method } from './apportion.ts';
import { districtVotes, type DistrictPlan } from './districts.ts';

export const SEED = 11;
/** No party's vote share may be dragged below this fraction. */
export const MIN_SHARE = 0.005;

export interface Outcome {
  /** Seats per party over the whole country. */
  seats: number[];
  /** Seats per district, then party. */
  district: number[][];
  /** Votes per district, then party. */
  votes: number[][];
  gallagher: number;
}

/** Gallagher least-squares index: the root of half the summed squared gaps (percentage points). */
export function gallagher(shares: number[], seats: number[]): number {
  const voteTotal = d3.sum(shares);
  const seatTotal = d3.sum(seats);
  const gaps = shares.map((s, i) => (100 * s) / voteTotal - (100 * seats[i]!) / seatTotal);
  return Math.sqrt(d3.sum(gaps, (g) => g * g) / 2);
}

export function elect(shares: number[], plan: DistrictPlan, method: Method, seed = SEED): Outcome {
  const votes = districtVotes(shares, plan, seed);
  const district = votes.map((v, d) => apportion(method, v, plan.sizes[d]!));
  const seats = shares.map((_, p) => d3.sum(district, (row) => row[p]));
  return { seats, district, votes, gallagher: gallagher(shares, seats) };
}

/** Party index per seat, left to right: each party's seats form one block in party order. */
export function seatOwners(seats: number[]): number[] {
  return seats.flatMap((n, party) => d3.range(n).map(() => party));
}

/**
 * Drags divider `i` (between party i and i + 1) to cumulative position `x` (0 to 1). Only those
 * two parties trade votes; neither goes below MIN_SHARE.
 */
export function moveDivider(shares: number[], i: number, x: number): number[] {
  const before = d3.sum(shares.slice(0, i));
  const after = before + shares[i]! + shares[i + 1]!;
  const pos = Math.min(after - MIN_SHARE, Math.max(before + MIN_SHARE, x));
  const next = shares.slice();
  next[i] = pos - before;
  next[i + 1] = after - pos;
  return next;
}
