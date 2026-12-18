// Seeded city layout: roads, water, parks, lots, heights
import { createSeededRandom } from 'animejs';

export type Kind = 'road' | 'water' | 'park' | 'lot' | 'building';

export interface Cell {
  i: number; // row-major index, also the stagger index
  c: number;
  r: number;
  kind: Kind;
  road: '' | 'x' | 'y' | 'xy'; // which way a road tile runs
  floors: number;
  tint: number; // building palette slot
  trees: { x: number; y: number }[]; // 0..1 inside the tile
}

export interface City {
  seed: number;
  n: number;
  cells: Cell[];
  loop: { c0: number; c1: number; r0: number; r1: number }; // the ring road cars drive on
}

export const MAX_FLOORS = 9;

export const generateCity = (seed: number, n: number): City => {
  const rnd = createSeededRandom(seed, 0, 1, 5);
  const int = (a: number, b: number): number => Math.floor(a + rnd() * (b - a + 1));
  const mid = (n - 1) / 2;

  // Two roads each way; the ring they form is where the traffic goes.
  const r0 = int(1, 2);
  const c0 = int(1, 2);
  const r1 = Math.min(n - 1, Math.max(r0 + 3, int(n - 3, n - 2)));
  const c1 = Math.min(n - 1, Math.max(c0 + 3, int(n - 3, n - 2)));

  // One lake or river mouth nudged in from a random edge.
  const side = int(0, 3);
  const wx = side === 0 ? -0.5 : side === 1 ? n - 0.5 : rnd() * (n - 1);
  const wy = side === 2 ? -0.5 : side === 3 ? n - 0.5 : rnd() * (n - 1);
  const wr = (1.5 + rnd() * 1.4) * (n / 9);

  const cells: Cell[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const isRow = r === r0 || r === r1;
      const isCol = c === c0 || c === c1;
      const cell: Cell = { i: r * n + c, c, r, kind: 'building', road: '', floors: 0, tint: int(0, 5), trees: [] };
      const centre = Math.hypot(c - mid, r - mid) / (n / 2);
      if (isRow || isCol) {
        cell.kind = 'road';
        cell.road = isRow && isCol ? 'xy' : isRow ? 'x' : 'y';
      } else if (Math.hypot(c - wx, r - wy) + rnd() * 0.7 < wr) {
        cell.kind = 'water';
      } else {
        const roll = rnd();
        cell.kind = roll < 0.15 ? 'park' : roll < 0.25 ? 'lot' : 'building';
        const tall = Math.pow(Math.max(0, 1 - centre * 0.9), 1.3);
        cell.floors = Math.max(1, Math.min(7, Math.round(1 + tall * 6 * (0.35 + 0.65 * rnd()))));
      }
      cells.push(cell);
    }
  }

  // Guarantee a few empty lots to tap, taken from the lowest buildings.
  const want = Math.round(n / 3);
  const have = (): number => cells.filter((k) => k.kind === 'lot').length;
  const low = cells.filter((k) => k.kind === 'building').sort((a, b) => a.floors - b.floors);
  while (have() < want && low.length) low.shift()!.kind = 'lot';

  for (const cell of cells) {
    const count = cell.kind === 'park' ? int(2, 4) : 0;
    for (let t = 0; t < count; t++) cell.trees.push({ x: 0.22 + rnd() * 0.56, y: 0.25 + rnd() * 0.55 });
    if (cell.kind !== 'building') cell.floors = 0;
  }
  return { seed, n, cells, loop: { c0, c1, r0, r1 } };
};
