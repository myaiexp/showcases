// The level grid and A*: shortest paths on 4-connected tiles, with an optional extra cost per tile
export interface Cell {
  x: number;
  y: number;
}

export interface Grid {
  w: number;
  h: number;
  /** Row-major, y * w + x. */
  solid: boolean[];
}

/** Extra cost of stepping onto (x, y): 0 for nothing, Infinity to forbid the tile. */
export type TileCost = (x: number, y: number) => number;

export const DIRS: readonly Cell[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

export const inGrid = (g: Grid, x: number, y: number): boolean => x >= 0 && y >= 0 && x < g.w && y < g.h;

/** Outside the grid counts as solid. */
export const isSolid = (g: Grid, x: number, y: number): boolean => !inGrid(g, x, y) || g.solid[y * g.w + x] === true;

export function gridOf(rows: readonly string[], wall = '#'): Grid {
  const w = rows[0]?.length ?? 0;
  const solid: boolean[] = [];
  for (const row of rows) for (let x = 0; x < w; x++) solid.push(row[x] === wall);
  return { w, h: rows.length, solid };
}

/**
 * The cheapest path from `from` to `to`, both included (`[from]` when they are the same tile), or
 * null when walls (or Infinity costs) close it off. Each step costs 1 plus `cost` of the tile it
 * enters; with no `cost` that is the shortest path.
 */
export function astar(g: Grid, from: Cell, to: Cell, cost?: TileCost): Cell[] | null {
  if (isSolid(g, from.x, from.y) || isSolid(g, to.x, to.y)) return null;
  const n = g.w * g.h;
  const start = from.y * g.w + from.x;
  const goal = to.y * g.w + to.x;
  const best = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const done = new Uint8Array(n);
  const open: number[] = [start];
  const f = new Float64Array(n);
  const h = (i: number): number => Math.abs((i % g.w) - to.x) + Math.abs(Math.floor(i / g.w) - to.y);
  best[start] = 0;
  f[start] = h(start);
  while (open.length) {
    let k = 0;
    for (let j = 1; j < open.length; j++) if (f[open[j]!]! < f[open[k]!]!) k = j;
    const cur = open[k]!;
    open[k] = open[open.length - 1]!;
    open.pop();
    if (done[cur]) continue;
    done[cur] = 1;
    if (cur === goal) break;
    const cx = cur % g.w;
    const cy = Math.floor(cur / g.w);
    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (isSolid(g, nx, ny)) continue;
      const extra = cost ? cost(nx, ny) : 0;
      if (!(extra < Infinity)) continue;
      const ni = ny * g.w + nx;
      const c = best[cur]! + 1 + extra;
      if (c < best[ni]!) {
        best[ni] = c;
        prev[ni] = cur;
        f[ni] = c + h(ni);
        open.push(ni);
      }
    }
  }
  if (!done[goal]) return null;
  const path: Cell[] = [];
  for (let i = goal; i !== -1; i = prev[i]!) path.push({ x: i % g.w, y: Math.floor(i / g.w) });
  return path.reverse();
}

/** Steps from each tile to the nearest of `goals` (-1 where none is reachable). */
export function distancesTo(g: Grid, goals: readonly Cell[]): Int16Array {
  const dist = new Int16Array(g.w * g.h).fill(-1);
  const queue: number[] = [];
  for (const c of goals) {
    if (isSolid(g, c.x, c.y)) continue;
    dist[c.y * g.w + c.x] = 0;
    queue.push(c.y * g.w + c.x);
  }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q]!;
    for (const d of DIRS) {
      const nx = (i % g.w) + d.x;
      const ny = Math.floor(i / g.w) + d.y;
      if (isSolid(g, nx, ny) || dist[ny * g.w + nx] !== -1) continue;
      dist[ny * g.w + nx] = dist[i]! + 1;
      queue.push(ny * g.w + nx);
    }
  }
  return dist;
}
