// Authored data: the seven parties, starting votes, card scenes and the copy
import * as d3 from 'd3';
import type { Method } from './apportion.ts';
import { PLANS, type DistrictPlan } from './districts.ts';
import { moveDivider, type Outcome } from './election.ts';

export interface Party {
  name: string;
  short: string;
  color: string;
}

/** Aldermere's seven parties, in the order they sit in the chamber, left to right. */
export const PARTIES: Party[] = [
  { name: 'Foundry Front', short: 'Foundry', color: '#e0623f' },
  { name: 'Lantern Party', short: 'Lantern', color: '#e9a93b' },
  { name: 'Meadow Alliance', short: 'Meadow', color: '#46b283' },
  { name: 'Tidewater Union', short: 'Tidewater', color: '#5bb7e8' },
  { name: 'Northern Compact', short: 'Compact', color: '#6579dc' },
  { name: 'Civic Renewal', short: 'Renewal', color: '#c97bb6' },
  { name: 'Orchard League', short: 'Orchard', color: '#a9a596' },
];

/** Party index to colour: the one place the palette is read. */
export const partyColor = d3.scaleOrdinal<number, string>(PARTIES.map((p) => p.color)).domain(d3.range(PARTIES.length));

export const START_SHARES = [0.287, 0.226, 0.163, 0.118, 0.094, 0.062, 0.05];

export const METHOD_LABELS: Record<Method, string> = { dhondt: "D'Hondt", sainte: 'Sainte-Laguë', hare: 'Hare' };
export const METHOD_NOTES: Record<Method, string> = {
  dhondt: "D'Hondt divides votes by 1, 2, 3 …: it favours big parties a little.",
  sainte: 'Sainte-Laguë divides by 1, 3, 5 …: it treats big and small parties more evenly.',
  hare: 'Hare gives whole quotas first, then the largest leftovers: it favours small parties a little.',
};

export const HEADLINE = 'How votes become seats';
export const BAR_TITLE = 'The vote: drag a divider';

const planSizes = (id: DistrictPlan['id']): number[] => PLANS.find((p) => p.id === id)!.sizes;

function tail(plan: DistrictPlan): string {
  const sizes = planSizes(plan.id);
  switch (plan.id) {
    case 'national':
      return 'One national district is as proportional as a method gets: what is left is rounding.';
    case 'regions':
      return `In ${sizes.length} uneven districts a party must win locally: the capital elects ${d3.max(sizes)}, the smallest district ${d3.min(sizes)}.`;
    case 'forty':
      return `With ${sizes[0]} seats a district, a party needs roughly one local vote in ${sizes[0]! + 1} to win even one.`;
    case 'single':
      return 'One seat per district is first past the post: the plurality winner takes it all, and the method no longer matters.';
  }
}

const pct = d3.format('.0f');

/** The sentence under the headline: who gains, who loses, and why the district plan matters. */
export function says(shares: number[], outcome: Outcome, plan: DistrictPlan, method: Method): string {
  const total = d3.sum(outcome.seats);
  const gap = shares.map((s, i) => outcome.seats[i]! / total - s / d3.sum(shares));
  const up = d3.maxIndex(gap);
  const off = d3.max(gap, Math.abs) ?? 0;
  const down = d3.minIndex(gap);
  const seats = (n: number): string => (n === 0 ? 'no seats' : `${n} seat${n === 1 ? '' : 's'}`);
  const lead =
    off < 0.005
      ? 'Seats follow votes almost exactly: no party is more than half a point away from its share.'
      : `${PARTIES[up]!.name} wins ${outcome.seats[up]} of ${total} seats on ${pct(100 * shares[up]!)}% of the vote. ${PARTIES[down]!.name} gets ${seats(outcome.seats[down]!)} for ${pct(100 * shares[down]!)}%.`;
  const note = plan.id === 'single' ? '' : ` ${METHOD_NOTES[method]}`;
  return `${lead} ${tail(plan)}${note}`;
}

export interface Scene {
  plan: number;
  method: Method;
  shares: number[];
}

/** The card's script: each scene is absolute, so the loop never drifts. */
export const SCENES: Scene[] = [
  { plan: 1, method: 'dhondt', shares: START_SHARES },
  { plan: 0, method: 'dhondt', shares: START_SHARES },
  { plan: 3, method: 'dhondt', shares: START_SHARES },
  { plan: 2, method: 'sainte', shares: moveDivider(moveDivider(START_SHARES, 0, 0.32), 3, 0.77) },
  { plan: 2, method: 'hare', shares: moveDivider(moveDivider(START_SHARES, 0, 0.32), 3, 0.77) },
  { plan: 1, method: 'sainte', shares: moveDivider(moveDivider(START_SHARES, 1, 0.47), 4, 0.92) },
];
