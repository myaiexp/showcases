// A seeded town as a contact network: households, workplaces, acquaintances
import * as d3 from 'd3';

/** What a link is: a household (everyone linked), a school or workplace (a few links each), an acquaintance. */
export type LinkKind = 0 | 1 | 2;

export interface Town {
  n: number;
  links: [number, number][];
  /** Parallel to `links`. */
  kind: LinkKind[];
  /** Household id per person. */
  home: number[];
  /** School or workplace id per person. */
  group: number[];
  /** Neighbourhood per person, 0 .. hoods - 1. */
  hood: number[];
  hoods: number;
}

export const TOWN_SIZE = 300;

/** Group sizes between 8 and 25 that sum to `m` (one smaller group only when m < 8). */
function chunkSizes(m: number, int: (lo: number, hi: number) => number): number[] {
  const sizes: number[] = [];
  let left = m;
  while (left > 0) {
    let s = left <= 25 ? left : int(8, 25);
    if (left > 25 && left - s < 8) s = left - 8;
    sizes.push(s);
    left -= s;
  }
  return sizes;
}

export function buildTown(seed: number, n = TOWN_SIZE): Town {
  const rand = d3.randomLcg(seed);
  const int = (lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
  const hoods = int(4, 6);
  const links: [number, number][] = [];
  const kind: LinkKind[] = [];
  const seen = new Set<number>();
  const add = (a: number, b: number, k: LinkKind): boolean => {
    if (a === b) return false;
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const key = lo * n + hi;
    if (seen.has(key)) return false;
    seen.add(key);
    links.push([lo, hi]);
    kind.push(k);
    return true;
  };

  // Households of 1-5, everyone linked; the first two members are adults, the rest children.
  const home: number[] = [];
  const hood: number[] = [];
  const adults: number[] = [];
  const children: number[] = [];
  for (let h = 0, person = 0; person < n; h++) {
    const size = Math.min(int(1, 5), n - person);
    const where = int(0, hoods - 1);
    for (let a = 0; a < size; a++) {
      home.push(h);
      hood.push(where);
      (a < 2 ? adults : children).push(person + a);
      for (let b = 0; b < a; b++) add(person + b, person + a, 0);
    }
    person += size;
  }

  // Workplaces and schools: mostly local (sorted by neighbourhood with noise), a few links each.
  const group = new Array<number>(n).fill(0);
  let nextGroup = 0;
  for (const people of [adults, children]) {
    const keyed = people.map((p) => ({ p, k: (hood[p] ?? 0) + rand() * 1.5 }));
    keyed.sort((a, b) => a.k - b.k);
    let at = 0;
    for (const size of chunkSizes(keyed.length, int)) {
      const members = keyed.slice(at, at + size).map((d) => d.p);
      at += size;
      for (const p of members) {
        group[p] = nextGroup;
        for (let made = 0, tries = 0; made < 2 && tries < 12; tries++) {
          if (add(p, members[int(0, members.length - 1)]!, 1)) made++;
        }
      }
      nextGroup++;
    }
  }

  // A few random acquaintances across town.
  for (let made = 0, tries = 0; made < Math.round(n * 0.2) && tries < n * 4; tries++) {
    if (add(int(0, n - 1), int(0, n - 1), 2)) made++;
  }
  return { n, links, kind, home, group, hood, hoods };
}

/** Average number of contacts per person. */
export const meanContacts = (t: Town): number => (2 * t.links.length) / t.n;
