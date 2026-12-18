// Route search over the station graph: fewest stops first, then fewest changes
import type { City } from './city.ts';

export interface Leg {
  line: number;
  from: number;
  to: number;
  stops: number;
}
export interface Route {
  from: number;
  to: number;
  legs: Leg[];
  stops: number;
  changes: number;
}

const STOP = 1000;
const CHANGE = 1;

/**
 * A breadth-first search over (station, line) states. A stop along a line costs a whole level and a
 * change of line a sliver of one, so the first goal reached has the fewest stops and, among those,
 * the fewest changes. Lines under construction are not part of the graph.
 */
export function findRoute(city: City, from: number, to: number): Route | null {
  if (from === to) return null;
  const lines = city.lines.filter((l) => !l.building);
  const key = (s: number, l: number): number => s * city.lines.length + l;
  const cost = new Map<number, number>();
  const prev = new Map<number, number>();
  const open: number[] = [];
  for (const l of city.stations[from]!.lines) {
    cost.set(key(from, l), 0);
    open.push(key(from, l));
  }
  let goal = -1;
  while (open.length > 0) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (cost.get(open[i]!)! < cost.get(open[bi]!)!) bi = i;
    const cur = open.splice(bi, 1)[0]!;
    const s = Math.floor(cur / city.lines.length);
    const l = cur % city.lines.length;
    if (s === to) {
      goal = cur;
      break;
    }
    const base = cost.get(cur)!;
    const relax = (next: number, add: number): void => {
      const c = base + add;
      if (c >= (cost.get(next) ?? Infinity)) return;
      if (!cost.has(next)) open.push(next);
      cost.set(next, c);
      prev.set(next, cur);
    };
    const stops = lines[l]?.stops ?? [];
    const at = stops.indexOf(s);
    for (const n of [stops[at - 1], stops[at + 1]]) if (n !== undefined) relax(key(n, l), STOP);
    for (const o of city.stations[s]!.lines) if (o !== l) relax(key(s, o), CHANGE);
  }
  if (goal < 0) return null;

  const chain: number[] = [];
  for (let c: number | undefined = goal; c !== undefined; c = prev.get(c)) chain.unshift(c);
  const legs: Leg[] = [];
  let changes = 0;
  let fresh = true;
  for (let i = 1; i < chain.length; i++) {
    const a = chain[i - 1]!;
    const c = chain[i]!;
    const sa = Math.floor(a / city.lines.length);
    const s = Math.floor(c / city.lines.length);
    const l = c % city.lines.length;
    if (sa === s) {
      changes++;
      fresh = true;
      continue;
    }
    const last = legs[legs.length - 1];
    if (last && !fresh) {
      last.to = s;
      last.stops++;
    } else legs.push({ line: l, from: sa, to: s, stops: 1 });
    fresh = false;
  }
  return { from, to, legs, stops: legs.reduce((n, leg) => n + leg.stops, 0), changes };
}
