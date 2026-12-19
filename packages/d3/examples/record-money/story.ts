// Model: revenue by format and year, the chapters, and the facts the copy states
import * as d3 from 'd3';
import type { RiaaRow } from '../../shared/data.ts';

/** Stack order, bottom to top: the order the formats arrived in. */
export const GROUP_ORDER = ['Vinyl', 'Tape', 'Disc', 'Download', 'Streaming', 'Other'] as const;

export interface Series {
  years: Date[];
  groups: string[];
  byGroup: Map<string, number[]>;
  /** Revenue per year, all groups, in millions of US dollars (inflation-adjusted). */
  total: number[];
}

/** One value per group and year (summed over its formats; a missing year counts as 0). */
export function series(rows: RiaaRow[]): Series {
  const stamps = d3.sort(new Set(rows.map((r) => +r.year)));
  const sums = d3.rollup(rows, (v) => d3.sum(v, (d) => d.revenue), (d) => d.group, (d) => +d.year);
  const known = GROUP_ORDER.filter((g) => sums.has(g)) as string[];
  const extra = d3.sort([...sums.keys()].filter((g) => !known.includes(g)));
  const groups = [...known, ...extra];
  const byGroup = new Map(groups.map((g) => [g, stamps.map((t) => sums.get(g)?.get(t) ?? 0)] as const));
  const total = stamps.map((_, i) => d3.sum(groups, (g) => byGroup.get(g)![i]));
  return { years: stamps.map((t) => new Date(t)), groups, byGroup, total };
}

/** One group's revenue in year `i` (0 when the group or year is missing). */
export const groupValue = (s: Series, g: string, i: number): number => s.byGroup.get(g)?.[i] ?? 0;

export const yearOf = (d: Date): number => d.getUTCFullYear();

export interface Mark {
  index: number;
  year: number;
  value: number;
}

/** The year with the highest total revenue. */
export function peak(s: Series): Mark {
  const index = d3.maxIndex(s.total);
  return { index, year: yearOf(s.years[index]!), value: s.total[index]! };
}

/** The lowest total after the peak. */
export function trough(s: Series): Mark {
  const from = peak(s).index;
  const index = from + d3.minIndex(s.total.slice(from));
  return { index, year: yearOf(s.years[index]!), value: s.total[index]! };
}

export interface Facts {
  first: number;
  last: number;
  firstTotal: number;
  lastTotal: number;
  peak: Mark;
  trough: Mark;
  /** Peak minus trough, in millions. */
  loss: number;
  /** The loss as a fraction of the peak. */
  lossShare: number;
  /** Last total minus the trough, in millions. */
  regained: number;
  /** The first year after downloads peaked that streaming earned more than downloads. */
  crossover: number | null;
  /** Each group's best year by share of the total. */
  lead: Map<string, { year: number; share: number }>;
  /** Each group's share of the total in the first and last year. */
  firstShare: Map<string, number>;
  lastShare: Map<string, number>;
  lastValue: Map<string, number>;
  /** Each group's share of the total in the peak year. */
  atPeak: Map<string, number>;
  /** Each group's change in revenue from the peak year to the trough, in millions. */
  change: Map<string, number>;
  downloadPeak: number | null;
  /** What downloads earned in their best year (0 with no downloads). */
  downloadPeakValue: number;
  /** Streaming revenue gained between the trough and the last year, in millions. */
  streamingGain: number;
}

export function facts(s: Series): Facts {
  const n = s.years.length;
  const p = peak(s);
  const t = trough(s);
  const shares = (g: string): number[] => s.years.map((_, i) => groupValue(s, g, i) / s.total[i]!);
  const lead = new Map(
    s.groups.map((g) => {
      const sh = shares(g);
      const i = d3.maxIndex(sh);
      return [g, { year: yearOf(s.years[i]!), share: sh[i]! }] as const;
    }),
  );
  const dl = s.byGroup.get('Download');
  const st = s.byGroup.get('Streaming');
  let crossover: number | null = null;
  if (dl && st) {
    for (let i = d3.maxIndex(dl) + 1; i < n; i++) {
      if (st[i]! > dl[i]!) {
        crossover = yearOf(s.years[i]!);
        break;
      }
    }
  }
  return {
    first: yearOf(s.years[0]!),
    last: yearOf(s.years[n - 1]!),
    firstTotal: s.total[0]!,
    lastTotal: s.total[n - 1]!,
    peak: p,
    trough: t,
    loss: p.value - t.value,
    lossShare: (p.value - t.value) / p.value,
    regained: s.total[n - 1]! - t.value,
    crossover,
    lead,
    firstShare: new Map(s.groups.map((g) => [g, shares(g)[0] ?? 0] as const)),
    lastShare: new Map(s.groups.map((g) => [g, shares(g)[n - 1] ?? 0] as const)),
    lastValue: new Map(s.groups.map((g) => [g, groupValue(s, g, n - 1)] as const)),
    atPeak: new Map(s.groups.map((g) => [g, shares(g)[p.index] ?? 0] as const)),
    change: new Map(s.groups.map((g) => [g, groupValue(s, g, t.index) - groupValue(s, g, p.index)] as const)),
    downloadPeak: dl ? yearOf(s.years[d3.maxIndex(dl)]!) : null,
    downloadPeakValue: dl ? (d3.max(dl) ?? 0) : 0,
    streamingGain: st ? st[n - 1]! - st[t.index]! : 0,
  };
}

export const VIEWS = ['total', 'stack', 'share', 'peak', 'fall', 'return', 'explore'] as const;
export type View = (typeof VIEWS)[number];

/** How the areas are drawn: one line, stacked in dollars, or stacked as shares of each year. */
export type Mode = 'total' | 'stack' | 'share';

export interface Chapter {
  id: string;
  view: View;
  kicker: string;
}

export const CHAPTERS: Chapter[] = [
  { id: 'total', view: 'total', kicker: 'The money' },
  { id: 'stack', view: 'stack', kicker: 'The formats' },
  { id: 'share', view: 'share', kicker: 'The hand-offs' },
  { id: 'peak', view: 'peak', kicker: 'The peak' },
  { id: 'fall', view: 'fall', kicker: 'The fall' },
  { id: 'return', view: 'return', kicker: 'The return' },
  { id: 'explore', view: 'explore', kicker: 'Explore' },
];

export function modeOf(view: View): Mode {
  return view === 'total' ? 'total' : view === 'share' ? 'share' : 'stack';
}

/** The group a view singles out (the others dim), if any. */
export function focusOf(view: View): string | null {
  return view === 'return' ? 'Streaming' : null;
}

/** The years a view shows (inclusive, whole years), or null for all of them. */
export function rangeOf(view: View, f: Facts): [number, number] | null {
  switch (view) {
    case 'peak':
      return [Math.max(f.first, f.peak.year - 9), Math.min(f.last, f.peak.year + 7)];
    case 'fall':
      return [Math.max(f.first, f.peak.year - 2), f.last];
    case 'return':
      return [Math.max(f.first, f.trough.year - 4), f.last];
    default:
      return null;
  }
}

/** One layer per group: [y0, y1] for each year, in the units of the mode (millions, or 0..1). */
export function layers(s: Series, mode: Mode): { group: string; points: [number, number][] }[] {
  if (mode === 'total') return s.groups.map((group) => ({ group, points: s.total.map((t) => [t, t] as [number, number]) }));
  const rows = s.years.map((_, i) => Object.fromEntries(s.groups.map((g) => [g, groupValue(s, g, i)])));
  const stack = d3.stack<Record<string, number>>().keys(s.groups).offset(mode === 'share' ? d3.stackOffsetExpand : d3.stackOffsetNone);
  return stack(rows).map((layer) => ({ group: layer.key, points: layer.map((p) => [p[0], p[1]] as [number, number]) }));
}
