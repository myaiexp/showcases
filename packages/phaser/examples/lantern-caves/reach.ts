// Jump reach on a cave grid: standing cells, their links and the shortest route

export const AIR = 0;
export const ROCK = 1;
/** A one-way ledge: solid to stand on, open to pass through from below. */
export const LEDGE = 2;

export interface Grid {
  w: number;
  h: number;
  cells: Uint8Array;
}

export interface Cell {
  x: number;
  y: number;
}

export type Kind = 'walk' | 'jump' | 'drop';

export interface Step extends Cell {
  /** How this cell is reached from the one before it on the route. */
  kind: Kind;
}

export interface Edge {
  to: number;
  kind: Kind;
  /** What the route search pays: a step is cheap, a long jump dear. */
  cost: number;
}

export interface Graph {
  w: number;
  h: number;
  /** Outgoing edges per cell index (empty for cells nobody can stand in). */
  edges: Edge[][];
  /** Every standing cell, as an index. */
  nodes: number[];
}

/** What the miner's jump can do, in tiles (the world's physics constants are tuned to stay inside). */
export const REACH = { up: 2, maxDrop: 12 };

/** Rock outside the sides and top, the open void below. */
export function tileAt(g: Grid, x: number, y: number): number {
  if (x < 0 || x >= g.w || y < 0) return ROCK;
  if (y >= g.h) return AIR;
  return g.cells[y * g.w + x]!;
}

/** A cell the miner can stand in: open, with rock or a ledge under it. */
export function isStand(g: Grid, x: number, y: number): boolean {
  if (tileAt(g, x, y) !== AIR) return false;
  const below = tileAt(g, x, y + 1);
  return below === ROCK || below === LEDGE;
}

const open = (g: Grid, x: number, y: number, up: boolean): boolean => {
  const t = tileAt(g, x, y);
  return t === AIR || (up && t === LEDGE);
};

function columnOpen(g: Grid, x: number, y0: number, y1: number, up: boolean): boolean {
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) if (!open(g, x, y, up)) return false;
  return true;
}

function rowOpen(g: Grid, y: number, x0: number, x1: number): boolean {
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (!open(g, x, y, false)) return false;
  return true;
}

/** Up the shaft at `a` (ledges let you through), over along row `ty`, down at `b`. */
function arcOpen(g: Grid, a: Cell, b: Cell, ty: number): boolean {
  return columnOpen(g, a.x, ty, a.y, true) && rowOpen(g, ty, a.x, b.x) && columnOpen(g, b.x, ty, b.y, false);
}

/**
 * How the miner gets from standing cell `a` to standing cell `b`, or null. Walking is a neighbour
 * on the same row. A drop leaves a ledge sideways and falls. A jump rises (at most REACH.up
 * tiles; narrower the higher it climbs) and needs the air above the whole arc: three tiles of
 * headroom for a hop across, one above the target for a climb.
 */
export function edgeKind(g: Grid, a: Cell, b: Cell): Kind | null {
  const dx = Math.abs(b.x - a.x);
  const up = a.y - b.y;
  if (dx === 0) return null;
  if (up === 0 && dx === 1) return 'walk';
  if (up < 0) {
    const fall = -up;
    const reach = 1 + Math.floor(Math.sqrt(fall));
    const side = b.x > a.x ? a.x + 1 : a.x - 1;
    if (dx <= reach && rowOpen(g, a.y, side, b.x) && columnOpen(g, b.x, a.y, b.y, false)) return 'drop';
    if (fall > REACH.maxDrop) return null;
  }
  if (up > REACH.up) return null;
  const maxDx = up >= 2 ? 2 : up === 1 ? 3 : 4;
  if (dx > maxDx) return null;
  // The miner is nearly a tile tall and a jump peaks near three, so rows beside the arc matter too:
  // a climb needs the row above the target and, at two up, the target's own row open all the way;
  // a hop across can clear two tiles of rock between, not three.
  if (up >= 1 ? !rowOpen(g, b.y - 1, a.x, b.x) || (up >= 2 && !rowOpen(g, b.y, a.x, b.x)) : !rowOpen(g, a.y - 2, a.x, b.x)) return null;
  return arcOpen(g, a, b, a.y - 3) ? 'jump' : null;
}

export function buildGraph(g: Grid): Graph {
  const { w, h } = g;
  const edges: Edge[][] = Array.from({ length: w * h }, () => []);
  const nodes: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isStand(g, x, y)) nodes.push(y * w + x);
  for (const i of nodes) {
    const a = { x: i % w, y: Math.floor(i / w) };
    for (let dx = -4; dx <= 4; dx++) {
      if (dx === 0) continue;
      for (let by = a.y - REACH.up; by <= a.y + REACH.maxDrop; by++) {
        const b = { x: a.x + dx, y: by };
        if (!isStand(g, b.x, b.y)) continue;
        const kind = edgeKind(g, a, b);
        if (kind) edges[i]!.push({ to: by * w + b.x, kind, cost: kind === 'walk' ? 1 : kind === 'drop' ? 2 : 3 + Math.abs(dx) });
      }
    }
  }
  return { w, h, edges, nodes };
}

export interface Search {
  from: number;
  /** Total edge cost from `from`, -1 where unreachable. */
  dist: Int32Array;
  prev: Int32Array;
  kind: Uint8Array;
}

const KINDS: Kind[] = ['walk', 'jump', 'drop'];

/** Cheapest routes from `from` (Dijkstra; the graphs are a few hundred cells). */
export function search(graph: Graph, from: number): Search {
  const n = graph.w * graph.h;
  const dist = new Int32Array(n).fill(-1);
  const prev = new Int32Array(n).fill(-1);
  const kind = new Uint8Array(n);
  const done = new Uint8Array(n);
  const open = [from];
  dist[from] = 0;
  while (open.length) {
    let best = 0;
    for (let k = 1; k < open.length; k++) if (dist[open[k]!]! < dist[open[best]!]!) best = k;
    const i = open[best]!;
    open[best] = open[open.length - 1]!;
    open.pop();
    if (done[i]) continue;
    done[i] = 1;
    for (const e of graph.edges[i]!) {
      const d = dist[i]! + e.cost;
      if (done[e.to] || (dist[e.to]! >= 0 && dist[e.to]! <= d)) continue;
      if (dist[e.to]! < 0) open.push(e.to);
      dist[e.to] = d;
      prev[e.to] = i;
      kind[e.to] = KINDS.indexOf(e.kind);
    }
  }
  return { from, dist, prev, kind };
}

/** The route from the search's origin to `to` (origin first), or [] when unreachable. */
export function routeTo(graph: Graph, s: Search, to: number): Step[] {
  if (s.dist[to]! < 0) return [];
  const out: Step[] = [];
  for (let i = to; i >= 0; i = s.prev[i]!) {
    out.push({ x: i % graph.w, y: Math.floor(i / graph.w), kind: KINDS[s.kind[i]!]! });
    if (i === s.from) break;
  }
  return out.reverse();
}

/** Marks every cell from which `target` can be reached. */
export function reachesTo(graph: Graph, target: number): Uint8Array {
  const rev = new Map<number, number[]>();
  for (const i of graph.nodes) {
    for (const e of graph.edges[i]!) {
      const list = rev.get(e.to);
      if (list) list.push(i);
      else rev.set(e.to, [i]);
    }
  }
  const seen = new Uint8Array(graph.w * graph.h);
  const queue = [target];
  seen[target] = 1;
  for (let q = 0; q < queue.length; q++) {
    for (const from of rev.get(queue[q]!) ?? []) {
      if (seen[from]) continue;
      seen[from] = 1;
      queue.push(from);
    }
  }
  return seen;
}
