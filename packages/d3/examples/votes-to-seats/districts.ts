// District plans and each district's seeded votes around the national shares
import * as d3 from 'd3';

export const TOTAL_SEATS = 200;
/** Votes cast per seat: districts have equal electorates per seat. */
const VOTES_PER_SEAT = 1000;
/** Spread of a party's district-to-district swing (log scale). */
const SWING = 0.45;

export interface DistrictPlan {
  id: 'national' | 'regions' | 'forty' | 'single';
  label: string;
  /** Seats per district; always sums to TOTAL_SEATS. */
  sizes: number[];
  caption: string;
}

const REGIONS = [35, 26, 22, 19, 17, 15, 13, 12, 11, 10, 8, 7, 5];
const NAMES = [
  'Capital', 'Harbour', 'Northgate', 'Old Mill', 'Eastmarch', 'Lowfield', 'Vale',
  'Highmoor', 'Saltings', 'Westwood', 'Fenland', 'Stonebridge', 'Outer Isles',
];

export const PLANS: DistrictPlan[] = [
  { id: 'national', label: '1', sizes: [TOTAL_SEATS], caption: 'One national district of 200 seats' },
  { id: 'regions', label: '13', sizes: REGIONS, caption: '13 districts of uneven size, 5 to 35 seats' },
  { id: 'forty', label: '40', sizes: d3.range(40).map(() => 5), caption: '40 districts of 5 seats' },
  { id: 'single', label: '200', sizes: d3.range(200).map(() => 1), caption: '200 districts of 1 seat' },
];

export function districtName(plan: DistrictPlan, i: number): string {
  if (plan.id === 'national') return 'The whole country';
  if (plan.id === 'regions') return NAMES[i] ?? `District ${i + 1}`;
  return `District ${i + 1}`;
}

const noiseCache = new Map<string, number[][]>();

/** Fixed swings for a plan and seed, so a district keeps its character while shares change. */
function swings(plan: DistrictPlan, seed: number, parties: number): number[][] {
  const key = `${plan.id}:${seed}:${parties}`;
  let z = noiseCache.get(key);
  if (!z) {
    const normal = d3.randomNormal.source(d3.randomLcg(seed))(0, 1);
    z = plan.sizes.map(() => d3.range(parties).map(() => Math.exp(SWING * normal())));
    noiseCache.set(key, z);
  }
  return z;
}

/**
 * Votes per district and party: the national `shares` (summing to 1) times a seeded swing, then
 * rescaled (a few rounds of alternating column and row scaling) until each district's shares sum
 * to one and the seat-weighted average over districts matches the national shares.
 */
export function districtVotes(shares: number[], plan: DistrictPlan, seed: number): number[][] {
  const m = swings(plan, seed, shares.length).map((row) => row.map((s, p) => s * shares[p]!));
  for (let round = 0; round < 12; round++) {
    shares.forEach((target, p) => {
      const have = d3.sum(m, (row, d) => (row[p]! * plan.sizes[d]!) / TOTAL_SEATS);
      if (have > 0) m.forEach((row) => (row[p]! *= target / have));
    });
    m.forEach((row) => {
      const sum = d3.sum(row);
      row.forEach((_, p) => (row[p]! /= sum));
    });
  }
  return m.map((row, d) => row.map((s) => s * plan.sizes[d]! * VOTES_PER_SEAT));
}
