// Disk Map: seeded helpers the file system generator builds folders and files with
import * as d3 from 'd3';
import { kindOf } from './kinds.ts';
import type { DiskNode } from './tree.ts';

export interface Kit {
  int(lo: number, hi: number): number;
  chance(p: number): boolean;
  pick<T>(list: readonly T[]): T;
  /** A log-normal size: `median` bytes, spread `sigma`, kept inside [lo, hi]. */
  size(median: number, sigma: number, lo: number, hi: number): number;
  /** Words in a shuffled order, then again with a number added when they run out. */
  deck(words: readonly string[]): () => string;
  dir(parent: DiskNode, name: string): DiskNode;
  file(parent: DiskNode, name: string, bytes: number): DiskNode;
  hex(n: number): string;
}

export function makeKit(seed: number): Kit {
  const rng = d3.randomLcg(seed);
  const lognormal = d3.randomLogNormal.source(rng);
  const shuffle = d3.shuffler(rng);
  const int = (lo: number, hi: number): number => lo + Math.floor(rng() * (hi - lo + 1));
  /** A name no sibling has: "IMG_1" then "IMG_1 2". */
  const free = (parent: DiskNode, name: string): string => {
    const taken = new Set(parent.children?.map((c) => c.name));
    if (!taken.has(name)) return name;
    const dot = name.lastIndexOf('.');
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : '';
    let k = 2;
    while (taken.has(`${stem} ${k}${ext}`)) k++;
    return `${stem} ${k}${ext}`;
  };
  const add = (parent: DiskNode, child: Omit<DiskNode, 'path'>): DiskNode => {
    const node: DiskNode = { ...child, name: free(parent, child.name), path: '' };
    node.path = `${parent.path}/${node.name}`;
    (parent.children ??= []).push(node);
    return node;
  };
  return {
    int,
    chance: (p) => rng() < p,
    pick: (list) => list[Math.floor(rng() * list.length)] as (typeof list)[number],
    size: (median, sigma, lo, hi) =>
      Math.round(Math.min(hi, Math.max(lo, median * lognormal(0, sigma)()))),
    deck(words) {
      let queue: string[] = [];
      let round = 0;
      return () => {
        if (queue.length === 0) {
          queue = shuffle([...words]);
          round++;
        }
        const word = queue.pop() ?? '';
        return round > 1 ? `${word} ${round}` : word;
      };
    },
    dir: (parent, name) => add(parent, { name, size: 0, children: [] }),
    file: (parent, name, bytes) => add(parent, { name, size: bytes, kind: kindOf(name) }),
    hex: (n) => Array.from({ length: n }, () => int(0, 15).toString(16)).join(''),
  };
}
