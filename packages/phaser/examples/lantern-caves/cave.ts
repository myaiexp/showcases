// Cave generation: seeded automata, a carved hop route, then crystals, lamps and bats
import {
  AIR,
  LEDGE,
  ROCK,
  buildGraph,
  edgeKind,
  reachesTo,
  routeTo,
  search,
  type Cell,
  type Graph,
  type Grid,
  type Step,
} from './reach.ts';

export const COLS = 84;
export const ROWS = 40;
export const CRYSTALS = 12;

export interface Cave {
  seed: number;
  grid: Grid;
  graph: Graph;
  start: Cell;
  lift: Cell;
  crystals: Cell[];
  /** The first `lampsOnRoute` lamps stand along the route, the rest off it. */
  lamps: Cell[];
  lampsOnRoute: number;
  /** Roost cells: open, with rock overhead. */
  bats: Cell[];
  /** The cheapest route from the start to the lift. */
  path: Step[];
}

export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cheb = (a: Cell, b: Cell): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

function shuffle<T>(list: T[], rand: () => number): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

interface Platform {
  x: number;
  y: number;
  len: number;
}

/** Cellular automata rock with a solid bed, an open void under it, and the hop chain carved through. */
function carve(w: number, h: number, rand: () => number): { cells: Uint8Array; keep: Uint8Array; plats: Platform[] } {
  /** The cells the route's carving opened: nothing may be built over them later. */
  const keep = new Uint8Array(w * h);
  const fixed = (x: number, y: number): boolean => x === 0 || x === w - 1 || y === 0 || y >= h - 3;
  let cells = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) cells[y * w + x] = y === h - 1 ? AIR : fixed(x, y) || rand() < 0.48 ? ROCK : AIR;
  }
  for (let pass = 0; pass < 5; pass++) {
    const next = cells.slice();
    for (let y = 1; y < h - 3; y++) {
      for (let x = 1; x < w - 1; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += cells[(y + dy) * w + x + dx] === ROCK ? 1 : 0;
        next[y * w + x] = n >= 5 ? ROCK : AIR;
      }
    }
    cells = next;
  }
  const fill = (x0: number, x1: number, y0: number, y1: number, v: number, floor = h - 4): void => {
    for (let y = Math.max(1, y0); y <= Math.min(floor, y1); y++) {
      for (let x = Math.max(1, x0); x <= Math.min(w - 2, x1); x++) {
        cells[y * w + x] = v;
        if (v === AIR) keep[y * w + x] = 1;
      }
    }
  };
  const pad = (p: Platform): void => fill(p.x, p.x + p.len - 1, p.y - 3, p.y, AIR);
  const plats: Platform[] = [{ x: 2, y: 10 + Math.floor(rand() * (h - 20)), len: 3 }];
  pad(plats[0]!);
  /** Hops from `p` one way to a new platform: headroom carved all along, a pit under wide gaps. */
  const extend = (p: Platform, dir: 1 | -1, bias: number): Platform | null => {
    const port = dir > 0 ? p.x + p.len - 1 : p.x;
    const up = bias === 0 ? [-2, -2, -1, 0, 1, 2, 2, 1] : bias < 0 ? [1, 1, 2, 0, 2, -1] : [-1, -1, -2, 0, -2, 1];
    const y2 = Math.min(h - 7, Math.max(6, p.y - up[Math.floor(rand() * up.length)]!));
    const d = Math.abs(p.y - y2);
    const lo = d === 0 ? 2 : 1;
    const hi = d === 2 ? 2 : d === 1 ? 3 : 4;
    const dist = lo + Math.floor(rand() * rand() * (hi - lo + 1));
    const len = 3 + Math.floor(rand() * 3);
    const tx = port + dir * dist;
    const q: Platform = { x: dir > 0 ? tx : tx - len + 1, y: y2, len };
    if (q.x < 3 || q.x + len > w - 3) return null;
    if (plats.some((r) => r !== p && q.x - 2 <= r.x + r.len && q.x + len + 1 >= r.x && Math.abs(q.y - r.y) <= 4)) return null;
    const top = Math.min(p.y, y2);
    const left = Math.min(port, tx);
    const right = Math.max(port, tx);
    fill(left, right, top - 3, top, AIR);
    fill(port, port, top, p.y, AIR);
    fill(tx, tx, top - 3, y2, AIR);
    if (dist >= 3 || (dist === 2 && rand() < 0.5)) fill(left + 1, right - 1, Math.max(p.y, y2) + 1, h - 2, AIR, h - 2);
    pad(q);
    plats.push(q);
    return q;
  };
  let p = plats[0]!;
  while (p.x + p.len - 1 < w - 14) {
    const bias = p.y > h * 0.62 ? -1 : p.y < h * 0.28 ? 1 : 0;
    const next = extend(p, 1, bias);
    if (!next) break;
    p = next;
  }
  for (const q of plats) fill(q.x, q.x + q.len - 1, q.y + 1, q.y + 1, ROCK);
  return { cells, keep, plats };
}

/** Rocks over every open cell the start cannot reach on foot, so no pocket floats off by itself. */
function keepMain(g: Grid, start: Cell): void {
  const seen = new Uint8Array(g.w * g.h);
  const queue = [start.y * g.w + start.x];
  seen[queue[0]!] = 1;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q]!;
    const x = i % g.w;
    for (const j of [i - g.w, i + g.w, x > 0 ? i - 1 : -1, x < g.w - 1 ? i + 1 : -1]) {
      if (j < 0 || j >= g.cells.length || seen[j] || g.cells[j] !== AIR) continue;
      seen[j] = 1;
      queue.push(j);
    }
  }
  for (let i = 0; i < g.cells.length; i++) if (!seen[i] && i < g.w * (g.h - 1)) g.cells[i] = ROCK;
}

/** Cells that can be reached from `from` and can come back to it. */
function mutual(graph: Graph, from: number): Uint8Array {
  const out = reachesTo(graph, from);
  const s = search(graph, from);
  for (let i = 0; i < out.length; i++) if (s.dist[i]! < 0) out[i] = 0;
  return out;
}

/**
 * Hangs one-way stepping ledges in the open halls, each a jump away (both ways) from a standing
 * cell already in the loop, so they stair up and down off the route. Placed in a batch and checked
 * once: if the lift left the loop or the loop shrank, the later half of the batch comes off. Cells the
 * route's own carving opened are off limits, so the guaranteed route survives.
 */
function addLedges(g: Grid, keep: Uint8Array, graph: Graph, start: number, lift: number, rand: () => number): Graph {
  const base = mutual(graph, start);
  const size = (m: Uint8Array): number => m.reduce((n, v) => n + v, 0);
  const before = size(base);
  const pool: Cell[] = graph.nodes.filter((i) => base[i]).map((i) => ({ x: i % g.w, y: Math.floor(i / g.w) }));
  const placed: { x: number; y: number; len: number }[] = [];
  for (let tries = 0; tries < 220 && placed.length < 16; tries++) {
    const n = pool[Math.floor(rand() * pool.length)]!;
    const side = rand() < 0.5 ? -1 : 1;
    const len = 2 + Math.floor(rand() * 2);
    const x = n.x + side * (1 + Math.floor(rand() * 4)) - (side < 0 ? len - 1 : 0);
    const y = n.y - [1, 2, 2, 1, 0, -1, -2, -1][Math.floor(rand() * 8)]!;
    if (x < 3 || x + len > g.w - 3 || y < 5 || y > g.h - 9) continue;
    let free = true;
    for (let k = 0; k < len && free; k++) {
      for (let dy = -3; dy <= 2 && free; dy++) free = g.cells[(y + dy) * g.w + x + k] === AIR && !keep[(y + dy) * g.w + x + k];
    }
    if (!free) continue;
    for (let k = 0; k < len; k++) g.cells[(y + 1) * g.w + x + k] = LEDGE;
    const near = { x: side > 0 ? x : x + len - 1, y };
    if (edgeKind(g, n, near) && edgeKind(g, near, n)) {
      placed.push({ x, y, len });
      pool.push({ x, y }, { x: x + len - 1, y });
    } else for (let k = 0; k < len; k++) g.cells[(y + 1) * g.w + x + k] = AIR;
  }
  for (;;) {
    const next = buildGraph(g);
    const m = mutual(next, start);
    if (!placed.length || (m[lift] && size(m) >= before)) return next;
    const drop = placed.splice(Math.floor(placed.length / 2));
    for (const l of drop) for (let k = 0; k < l.len; k++) g.cells[(l.y + 1) * g.w + l.x + k] = AIR;
  }
}

function build(seed: number, w: number, h: number, nBats: number): Cave | null {
  const rand = mulberry32(seed);
  const { cells, keep, plats } = carve(w, h, rand);
  const grid: Grid = { w, h, cells };
  const first = plats[0]!;
  const last = plats[plats.length - 1]!;
  const start = { x: first.x + 1, y: first.y };
  const lift = { x: last.x + Math.floor(last.len / 2), y: last.y };
  keepMain(grid, start);
  const s0 = start.y * w + start.x;
  const graph = addLedges(grid, keep, buildGraph(grid), s0, lift.y * w + lift.x, rand);
  const liftIdx = lift.y * w + lift.x;
  const inLoop = mutual(graph, s0);
  const path = routeTo(graph, search(graph, s0), liftIdx);
  const loop = graph.nodes.filter((i) => inLoop[i]).map((i): Cell => ({ x: i % w, y: Math.floor(i / w) }));
  if (!inLoop[liftIdx] || path.length < 12 || loop.length < 40) return null;

  const fromPath = (c: Cell): number => path.reduce((m, p) => Math.min(m, cheb(c, p)), 99);
  const taken: Cell[] = [start, lift];
  const free = (c: Cell, gap: number): boolean => taken.every((t) => cheb(t, c) >= gap);
  const nearest = (k: number, gap: number): Cell | null => {
    for (const o of [0, 1, -1, 2, -2, 3, -3]) {
      const p = path[k + o];
      if (p && free(p, gap)) return { x: p.x, y: p.y };
    }
    return null;
  };

  const crystals: Cell[] = [];
  for (let i = 1; i <= 6; i++) {
    const c = nearest(Math.round((i * (path.length - 1)) / 7), 3);
    if (!c) return null;
    crystals.push(c);
    taken.push(c);
  }
  const deep = shuffle(loop.map((c) => ({ c, d: fromPath(c) })), rand);
  for (const [away, gap] of [[6, 5], [4, 4], [3, 3], [3, 2]] as const) {
    for (const { c, d } of deep) if (d >= away && crystals.length < CRYSTALS && free(c, gap)) crystals.push(c), taken.push(c);
  }
  for (const c of shuffle(loop.slice(), rand)) if (crystals.length < CRYSTALS && free(c, 1)) crystals.push(c), taken.push(c);
  if (crystals.length < CRYSTALS) return null;

  const lamps: Cell[] = [];
  for (const f of [0.22, 0.5, 0.78]) {
    const c = nearest(Math.round(f * (path.length - 1)), 2);
    if (!c) return null;
    lamps.push(c);
    taken.push(c);
  }
  const lampsOnRoute = lamps.length;
  const away = shuffle(loop.filter((c) => fromPath(c) >= 4 && fromPath(c) <= 14 && free(c, 6)), rand);
  const off = away[0] ?? loop.reduce((a, c) => (fromPath(c) > fromPath(a) ? c : a), loop[0]!);
  lamps.push(off);

  const roosts: Cell[] = [];
  for (let y = 2; y < h - 6; y++) {
    for (let x = 3; x < w - 3; x++) {
      const at = (dy: number): number => cells[(y + dy) * w + x]!;
      if (at(0) === AIR && at(-1) === ROCK && at(1) === AIR && at(2) === AIR && cheb({ x, y }, start) >= 12) roosts.push({ x, y });
    }
  }
  const bats: Cell[] = [];
  for (const gap of [7, 5, 3]) {
    for (const c of shuffle(roosts.filter((r) => fromPath(r) <= 8), rand)) {
      if (bats.length < nBats && bats.every((b) => cheb(b, c) >= gap)) bats.push(c);
    }
  }
  return { seed, grid, graph, start, lift, crystals, lamps, lampsOnRoute, bats, path };
}

/**
 * A cave for `seed`: same seed, same cave. The route (a chain of hops no wider than the miner can
 * jump, carved through the automata rock) is guaranteed: start and lift are in one loop of
 * standing cells, and so are all twelve crystals and the lamps. A seed that rolls a bad cave
 * quietly tries the next derived one.
 */
export function generate(seed: number, cols = COLS, rows = ROWS, bats = 5): Cave {
  for (let attempt = 0; attempt < 60; attempt++) {
    const cave = build((seed + attempt * 7919) >>> 0, cols, rows, bats);
    if (cave) return { ...cave, seed };
  }
  throw new Error(`no cave for seed ${seed}`);
}

export const cellIndex = (g: Grid, c: Cell): number => c.y * g.w + c.x;
