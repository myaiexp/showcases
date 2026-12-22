// Seeded request-trace data for the sequence chart examples: services as rows, events as dots on time
import VChart from '@visactor/vchart';
import { registerSequenceChart } from '@visactor/vchart-extension';
import { seededLcg } from '@/random.ts';
import type { ISpec } from './chart.ts';

// Since VChart 2.2 the sequence chart (and its dot and link series) live in the extension package.
registerSequenceChart({ VChart });

export const SERVICES = ['gateway', 'auth', 'orders', 'payments', 'inventory'];
export const T0 = Date.UTC(2026, 10, 14, 9, 0, 0);
export const MINUTE = 60_000;

export interface Dot {
  event_time: number;
  node_name: string;
  event_type: string;
}
export interface Row {
  service: string;
  type: string;
  dots: Dot[];
}
export interface Link {
  from: string;
  to: string;
  link_type: string;
}

/** One row per service; each has 3 to 5 events between 09:00 and 10:00. Links join events of neighbouring services. */
export function trace(seed = 6): { rows: Row[]; links: Link[] } {
  const r = seededLcg(seed);
  const types = ['request', 'response', 'retry', 'error'];
  const rows: Row[] = SERVICES.map((service, si) => {
    const n = 3 + Math.floor(r() * 3);
    const dots = Array.from({ length: n }, (_, i): Dot => {
      const event_type = i === 0 ? 'request' : (types[Math.floor(r() * 4)] as string);
      return {
        event_time: T0 + Math.round(((si * 2 + i * 9 + r() * 6) % 58) * MINUTE),
        node_name: `${service}_${i}_${event_type}`,
        event_type,
      };
    });
    return { service, type: service, dots: dots.sort((a, b) => a.event_time - b.event_time) };
  });
  const links: Link[] = [];
  rows.forEach((row, si) => {
    const next = rows[si + 1];
    if (!next) return;
    row.dots.slice(0, 3).forEach((d, i) => {
      const to = next.dots[i];
      if (to) links.push({ from: d.node_name, to: to.node_name, link_type: i % 2 === 0 ? 'call' : 'callback' });
    });
  });
  return { rows, links };
}

/** A card has room for about three rows: keep the first `n` services and the links between them. */
export function fit(data: { rows: Row[]; links: Link[] }, preview: boolean, n = 3): { rows: Row[]; links: Link[] } {
  if (!preview) return data;
  const rows = data.rows.slice(0, n);
  const names = new Set(rows.flatMap((r) => r.dots.map((d) => d.node_name)));
  return { rows, links: data.links.filter((l) => names.has(l.from) && names.has(l.to)) };
}

/** Counts per five-minute bucket for the bar series: { start_time, end_time, value }. */
export function buckets(seed = 1, scale = 10): { start_time: number; end_time: number; value: number }[] {
  const r = seededLcg(seed);
  return Array.from({ length: 12 }, (_, i) => ({
    start_time: T0 + i * 5 * MINUTE,
    end_time: T0 + (i + 1) * 5 * MINUTE,
    value: Math.round(r() * scale),
  }));
}

export const asSpec = (spec: object): ISpec => spec as ISpec;
