// Seat apportionment: D'Hondt, Sainte-Laguë, Hare, and the working table
import * as d3 from 'd3';

export type Method = 'dhondt' | 'sainte' | 'hare';
export const METHODS: Method[] = ['dhondt', 'sainte', 'hare'];

/** Divisor for a party that already holds `held` seats. */
const divisor = (method: Method, held: number): number => (method === 'dhondt' ? held + 1 : 2 * held + 1);

/**
 * Highest averages: each seat goes to the party with the largest votes / divisor. Quotients are
 * compared by cross-multiplication, so equal ones are exactly equal; ties go to the party with
 * more votes, then to the earlier party.
 */
function highestAverages(votes: number[], seats: number, method: Method): number[] {
  const won = votes.map(() => 0);
  for (let k = 0; k < seats; k++) {
    let best = 0;
    for (let i = 1; i < votes.length; i++) {
      const lhs = votes[i]! * divisor(method, won[best]!);
      const rhs = votes[best]! * divisor(method, won[i]!);
      if (lhs > rhs || (lhs === rhs && votes[i]! > votes[best]!)) best = i;
    }
    won[best]!++;
  }
  return won;
}

/** Largest remainder with the Hare quota (total / seats): whole quotas, then the biggest remainders. */
export function hare(votes: number[], seats: number): number[] {
  const total = d3.sum(votes);
  if (total <= 0 || seats <= 0) return votes.map(() => 0);
  const exact = votes.map((v) => (v * seats) / total);
  const won = exact.map((e) => Math.floor(e + 1e-9));
  const order = d3.range(votes.length).sort((a, b) => {
    const ra = exact[a]! - won[a]!;
    const rb = exact[b]! - won[b]!;
    if (Math.abs(ra - rb) > 1e-9) return rb - ra;
    return votes[b]! - votes[a]! || a - b;
  });
  const left = seats - d3.sum(won);
  for (let k = 0; k < left; k++) won[order[k % order.length]!]!++;
  return won;
}

export const dhondt = (votes: number[], seats: number): number[] => highestAverages(votes, seats, 'dhondt');
export const sainteLague = (votes: number[], seats: number): number[] => highestAverages(votes, seats, 'sainte');

export function apportion(method: Method, votes: number[], seats: number): number[] {
  if (method === 'hare') return hare(votes, seats);
  return highestAverages(votes, seats, method);
}

export interface Cell {
  text: string;
  lit: boolean;
}
export interface Table {
  rows: { label: string; cells: Cell[] }[];
  note: string;
  /** Divisor rows left out because the table shows at most `MAX_ROWS` of them. */
  truncated: boolean;
}
export const MAX_ROWS = 8;

const fmt = (v: number): string => d3.format(v >= 100 ? ',.0f' : ',.1f')(v);

/**
 * The working behind a district's result: the divisors x parties grid (lit cells are the
 * winning quotients) for the two highest-averages methods, quota and remainders for Hare, and the
 * vote counts for a single seat.
 */
export function quotientTable(method: Method, votes: number[], seats: number): Table {
  const won = apportion(method, votes, seats);
  const lit = (i: number): boolean => won[i]! > 0;
  if (seats === 1) {
    return {
      rows: [{ label: 'Votes', cells: votes.map((v, i) => ({ text: fmt(v), lit: lit(i) })) }],
      note: 'One seat: the party with the most votes wins it, whatever the method.',
      truncated: false,
    };
  }
  if (method === 'hare') {
    const total = d3.sum(votes);
    const exact = votes.map((v) => (v * seats) / total);
    const whole = exact.map((e) => Math.floor(e + 1e-9));
    return {
      rows: [
        { label: 'Votes', cells: votes.map((v) => ({ text: fmt(v), lit: false })) },
        { label: 'Whole quotas', cells: whole.map((w) => ({ text: String(w), lit: w > 0 })) },
        { label: 'Remainder', cells: exact.map((e, i) => ({ text: (e - whole[i]!).toFixed(2), lit: won[i]! > whole[i]! })) },
        { label: 'Seats', cells: won.map((w) => ({ text: String(w), lit: false })) },
      ],
      note: `Quota ${fmt(total / seats)} votes a seat: whole quotas first, then the largest remainders take the other ${seats - d3.sum(whole)}.`,
      truncated: false,
    };
  }
  const shown = Math.min(MAX_ROWS, Math.max(2, (d3.max(won) ?? 0) + 1));
  const rows = d3.range(shown).map((k) => ({
    label: `÷ ${divisor(method, k)}`,
    cells: votes.map((v, i) => ({ text: fmt(v / divisor(method, k)), lit: k < won[i]! })),
  }));
  rows.push({ label: 'Seats', cells: won.map((w) => ({ text: String(w), lit: false })) });
  const truncated = (d3.max(won) ?? 0) > MAX_ROWS;
  const series = method === 'dhondt' ? '1, 2, 3, …' : '1, 3, 5, …';
  return {
    rows,
    note: `${seats} seats. Votes are divided by ${series}; the ${seats} largest quotients each win a seat${truncated ? ` (first ${MAX_ROWS} divisors shown)` : ''}.`,
    truncated,
  };
}
