// The autopilot: a search over (tile, time) that predicts every guard's cone and waits in safe tiles
import { DIRS, distancesTo, type Cell } from './grid.ts';
import { laserHits, watchersAt, type Level } from './levels.ts';
import { sees, type Watcher } from './vision.ts';

/** What a player (or the autopilot) asks for this tick. */
export interface Intent {
  /** Index into DIRS: one tile that way. */
  step: number | null;
  /** Walk to this tile by the shortest path (a tap). */
  to: Cell | null;
}

export const NONE: Readonly<Intent> = { step: null, to: null };

export interface PilotView {
  level: Level;
  /** The level clock, ms. */
  t: number;
  /** The tile the thief is on or walking into. */
  cell: Cell;
  taken: readonly boolean[];
  stepMs: number;
  /** A reckless pilot trusts a thinner margin than the cones really have, and clips an edge now and then. */
  reckless: boolean;
  memo: { nextAt: number };
}

/** How far ahead the search looks, in steps. */
const HORIZON = 38;
const RAD = Math.PI / 180;

/** A watcher grown (calm) or shrunk (reckless) by the pilot's margin. */
function margin(w: Watcher, reckless: boolean): Watcher {
  return reckless
    ? { ...w, fov: w.fov - 12 * RAD, range: w.range - 0.7 }
    : { ...w, fov: w.fov + 9 * RAD, range: w.range + 0.55 };
}

/** The tile to go for: the nearest unlifted artwork, else the skylight. */
export function goalsOf(level: Level, taken: readonly boolean[]): Cell[] {
  const left = level.artworks.filter((_, i) => !taken[i]);
  return left.length ? left : [level.exit];
}

export function think(v: PilotView): Intent {
  if (v.t < v.memo.nextAt) return NONE;
  const { level, cell } = v;
  const g = level.grid;
  const n = g.w * g.h;
  const half = v.stepMs / 2;
  // Danger of every tile at every half step, filled in as the search asks.
  const slots = 2 * HORIZON + 1;
  const seen = new Uint8Array(slots * n);
  const watch: Watcher[][] = [];
  const unsafe = (slot: number, i: number): boolean => {
    const at = slot * n + i;
    if (seen[at]) return seen[at] === 2;
    const t = v.t + slot * half;
    const ws = (watch[slot] ??= watchersAt(level, t).map((w) => margin(w, v.reckless)));
    const x = i % g.w;
    const y = Math.floor(i / g.w);
    const p = { x: x + 0.5, y: y + 0.5 };
    const bad = laserHits(level, x, y, t) || ws.some((w) => sees(w, p, level.walls));
    seen[at] = bad ? 2 : 1;
    return bad;
  };

  const goals = goalsOf(level, v.taken);
  const isGoal = new Uint8Array(n);
  for (const c of goals) isGoal[c.y * g.w + c.x] = 1;
  const parent = new Int32Array((HORIZON + 1) * n).fill(-1);
  const start = cell.y * g.w + cell.x;
  let layer = [start];
  let found = -1;
  let foundK = 0;
  let last = layer;
  let lastK = 0;
  for (let k = 1; k <= HORIZON && layer.length && found < 0; k++) {
    const next: number[] = [];
    const mark = new Uint8Array(n);
    for (const i of layer) {
      const x = i % g.w;
      const y = Math.floor(i / g.w);
      const moves: number[] = [];
      for (const d of DIRS) {
        const nx = x + d.x;
        const ny = y + d.y;
        if (nx >= 0 && ny >= 0 && nx < g.w && ny < g.h && !g.solid[ny * g.w + nx]) moves.push(ny * g.w + nx);
      }
      moves.push(i);
      for (const j of moves) {
        if (mark[j]) continue;
        if (unsafe(2 * k, j) || unsafe(2 * k - 1, j)) continue;
        if (j !== i && k > 1 && unsafe(2 * k - 1, i)) continue;
        mark[j] = 1;
        parent[k * n + j] = i;
        next.push(j);
        if (isGoal[j] && found < 0) {
          found = j;
          foundK = k;
        }
      }
    }
    layer = next;
    if (next.length) {
      last = next;
      lastK = k;
    }
  }
  let target = found;
  let k = foundK;
  if (target < 0 && lastK > 0) {
    // No safe way there inside the horizon: edge towards the goal as far as safety allows.
    const dist = distancesTo(g, goals);
    target = last.reduce((b, j) => (dist[j]! >= 0 && (dist[b]! < 0 || dist[j]! < dist[b]!) ? j : b), last[0]!);
    k = lastK;
  }
  if (target < 0) {
    // Boxed in by danger on every side: take the least bad of staying or one step.
    const dist = distancesTo(g, goals);
    const options = [start];
    for (const d of DIRS) {
      const nx = cell.x + d.x;
      const ny = cell.y + d.y;
      if (nx >= 0 && ny >= 0 && nx < g.w && ny < g.h && !g.solid[ny * g.w + nx]) options.push(ny * g.w + nx);
    }
    const cost = (j: number): number => (unsafe(1, j) ? 2 : 0) + (unsafe(2, j) ? 2 : 0) + (dist[j]! >= 0 ? dist[j]! / 100 : 1);
    const pick = options.reduce((b, j) => (cost(j) < cost(b) ? j : b), start);
    return pick === start ? NONE : stepTo(cell, { x: pick % g.w, y: Math.floor(pick / g.w) });
  }
  let at = target;
  for (let kk = k; kk > 1; kk--) at = parent[kk * n + at]!;
  const next = { x: at % g.w, y: Math.floor(at / g.w) };
  if (next.x === cell.x && next.y === cell.y) {
    v.memo.nextAt = v.t + 80;
    return NONE;
  }
  return stepTo(cell, next);
}

function stepTo(a: Cell, b: Cell): Intent {
  return { step: DIRS.findIndex((d) => d.x === b.x - a.x && d.y === b.y - a.y), to: null };
}
