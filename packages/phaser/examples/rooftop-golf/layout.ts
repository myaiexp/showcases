// Rooftop Golf: parses a hole's map, merges tiles into rectangles, checks lines of sight
import type { Hole } from './holes.ts';
import type { Vec } from './shot.ts';

/** World units per tile. */
export const TILE = 64;

export interface Cell {
  c: number;
  r: number;
}

export interface Layout {
  hole: Hole;
  cols: number;
  rows: number;
  tee: Cell;
  cup: Cell;
  a: Cell | null;
  b: Cell | null;
  /** The map character at a tile (a space outside the map). */
  at(c: number, r: number): string;
}

export interface TileRect {
  c: number;
  r: number;
  w: number;
  h: number;
  ch: string;
}

const find = (rows: string[], ch: string): Cell | null => {
  for (let r = 0; r < rows.length; r++) {
    const c = rows[r]!.indexOf(ch);
    if (c >= 0) return { c, r };
  }
  return null;
};

export function parseHole(hole: Hole): Layout {
  const rows = hole.map;
  const cols = Math.max(...rows.map((s) => s.length));
  const tee = find(rows, 'T');
  const cup = find(rows, 'O');
  if (!tee || !cup) throw new Error(`hole ${hole.name} needs a tee and a cup`);
  return {
    hole,
    cols,
    rows: rows.length,
    tee,
    cup,
    a: find(rows, 'a'),
    b: find(rows, 'b'),
    at: (c, r) => rows[r]?.[c] ?? ' ',
  };
}

/** Tiles a ball cannot be on: walls, the void outside, puddles. */
export const isBlocked = (ch: string): boolean => ch === '#' || ch === ' ' || ch === '~';

export const FAN_DIR: Record<string, Vec> = { R: { x: 1, y: 0 }, L: { x: -1, y: 0 }, U: { x: 0, y: -1 }, D: { x: 0, y: 1 } };
export const SLOPE_DIR: Record<string, Vec> = { '>': { x: 1, y: 0 }, '<': { x: -1, y: 0 }, '^': { x: 0, y: -1 }, v: { x: 0, y: 1 } };

/** The centre of a tile in world units. */
export const centerOf = (cell: Cell): Vec => ({ x: (cell.c + 0.5) * TILE, y: (cell.r + 0.5) * TILE });

/** Greedy rectangles over the tiles `pick` accepts: runs along a row, then equal runs stacked. */
export function mergeRects(l: Layout, pick: (ch: string) => boolean): TileRect[] {
  const out: TileRect[] = [];
  for (let r = 0; r < l.rows; r++) {
    let c = 0;
    while (c < l.cols) {
      const ch = l.at(c, r);
      if (!pick(ch)) {
        c++;
        continue;
      }
      let w = 1;
      while (c + w < l.cols && l.at(c + w, r) === ch) w++;
      const up = out.find((q) => q.ch === ch && q.c === c && q.w === w && q.r + q.h === r);
      if (up) up.h++;
      else out.push({ c, r, w, h: 1, ch });
      c += w;
    }
  }
  return out;
}

/** True when a ball of `margin` tiles' radius can roll the straight line a→b (tile units) without touching a wall or puddle. */
export function lineClear(l: Layout, a: Vec, b: Vec, margin = 0.35): boolean {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.max(1, Math.ceil(len / 0.1));
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n;
    const y = a.y + ((b.y - a.y) * i) / n;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      if (isBlocked(l.at(Math.floor(x + dx * margin), Math.floor(y + dy * margin)))) return false;
    }
  }
  return true;
}
