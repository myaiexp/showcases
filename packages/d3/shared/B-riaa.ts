// The docs' RIAA revenue pivoted: one row per year, one column per format group
import * as d3 from 'd3';
import { riaa } from './data.ts';

export interface RiaaWide {
  /** The six format groups, biggest total first. */
  keys: string[];
  /** One row per year: `{ year, Tape: …, Disc: …, … }` in millions of dollars. */
  rows: ({ year: Date } & Record<string, number>)[];
}

/** US music revenue 1973–2018 summed by group (Vinyl, Tape, Disc, Download, Streaming, Other). */
export async function riaaWide(): Promise<RiaaWide> {
  const long = await riaa();
  const keys = d3
    .sort(d3.rollup(long, (v) => d3.sum(v, (d) => d.revenue), (d) => d.group), (a) => -a[1])
    .map((d) => d[0]);
  const rows = d3.sort(d3.group(long, (d) => +d.year), (a) => a[0]).map(([t, v]) => {
    const row = { year: new Date(t) } as { year: Date } & Record<string, number>;
    for (const k of keys) row[k] = d3.sum(v.filter((d) => d.group === k), (d) => d.revenue);
    return row;
  });
  return { keys, rows };
}
