// Greenhouse solver: BFS over pot pushes with dead-square pruning
import { DIRS, neighbour, type Dir, type Layout, type State } from './sokoban.ts';

const OPPOSITE: Record<Dir, Dir> = { U: 'D', D: 'U', L: 'R', R: 'L' };

/**
 * Cells a pot can ever be pushed from onto a target: pull a pot back from each target (the pot
 * goes one cell away, the gardener two) and keep what is reachable. A pot anywhere else is stuck.
 */
export function aliveCells(l: Layout): boolean[] {
  const alive: boolean[] = new Array<boolean>(l.w * l.h).fill(false);
  const queue: number[] = [];
  l.target.forEach((t, i) => {
    if (t) {
      alive[i] = true;
      queue.push(i);
    }
  });
  while (queue.length) {
    const cell = queue.pop()!;
    for (const d of DIRS) {
      const pot = neighbour(l, cell, d);
      const player = pot < 0 ? -1 : neighbour(l, pot, d);
      if (pot >= 0 && player >= 0 && l.floor[pot] && l.floor[player] && !alive[pot]) {
        alive[pot] = true;
        queue.push(pot);
      }
    }
  }
  return alive;
}

/** True when the pot at `i` sits in a 2x2 block of walls and pots that cannot ever move. */
function frozenSquare(l: Layout, pots: ReadonlySet<number>, i: number): boolean {
  const x = i % l.w;
  const y = Math.floor(i / l.w);
  const solid = (cx: number, cy: number): number =>
    cx < 0 || cy < 0 || cx >= l.w || cy >= l.h || !l.floor[cy * l.w + cx] ? 1 : pots.has(cy * l.w + cx) ? 2 : 0;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const cells = [solid(x + sx, y), solid(x, y + sy), solid(x + sx, y + sy)];
      if (cells.every((c) => c > 0)) {
        const squares = [i, ...(cells[0] === 2 ? [i + sx] : []), ...(cells[1] === 2 ? [i + sy * l.w] : []), ...(cells[2] === 2 ? [i + sx + sy * l.w] : [])];
        if (squares.some((c) => !l.target[c])) return true;
      }
    }
  }
  return false;
}

/**
 * Floods the cells the gardener can reach from `from` around the pots in `occ` (1 = pot), into
 * `seen` (the cell it was entered from, -1 elsewhere); returns the lowest cell reached.
 */
function flood(l: Layout, from: number, occ: Uint8Array, seen: Int32Array, queue: Int32Array): number {
  seen.fill(-1);
  let head = 0;
  let tail = 0;
  let lowest = from;
  queue[tail++] = from;
  seen[from] = from;
  while (head < tail) {
    const c = queue[head++]!;
    if (c < lowest) lowest = c;
    for (const d of DIRS) {
      const n = neighbour(l, c, d);
      if (n >= 0 && l.floor[n] && seen[n]! < 0 && !occ[n]) {
        seen[n] = c;
        queue[tail++] = n;
      }
    }
  }
  return lowest;
}

/** The dirs that walk the gardener from `from` to `to` (both reachable, pots in the way). */
function walk(l: Layout, from: number, to: number, pots: ReadonlySet<number>): Dir[] {
  const occ = new Uint8Array(l.w * l.h);
  pots.forEach((p) => (occ[p] = 1));
  const seen = new Int32Array(l.w * l.h);
  flood(l, from, occ, seen, new Int32Array(l.w * l.h));
  const out: Dir[] = [];
  for (let c = to; c !== from; c = seen[c]!) {
    const p = seen[c]!;
    out.push(DIRS.find((d) => neighbour(l, p, d) === c)!);
  }
  return out.reverse();
}

interface Node {
  pots: number[];
  player: number;
  parent: number;
  /** Cell the gardener stands on to push, and the push direction. */
  from: number;
  dir: Dir;
}

/**
 * The gardener's moves that solve `start`, fewest pushes first, or null when there is no
 * solution or `limit` positions were expanded. Positions are (pot cells, the gardener's region).
 */
export function solve(start: State, limit = 400_000): Dir[] | null {
  const l = start.layout;
  const size = l.w * l.h;
  const alive = aliveCells(l);
  const done = (pots: number[]): boolean => pots.every((p) => l.target[p]);
  const occ = new Uint8Array(size);
  const seen = new Int32Array(size);
  const queue = new Int32Array(size);
  const nodes: Node[] = [{ pots: start.pots.slice().sort((a, b) => a - b), player: start.player, parent: -1, from: -1, dir: 'U' }];
  const visited = new Set<string>();
  const keyOf = (pots: number[], low: number): string => String.fromCharCode(...pots, low);
  nodes[0]!.pots.forEach((p) => (occ[p] = 1));
  visited.add(keyOf(nodes[0]!.pots, flood(l, start.player, occ, seen, queue)));
  let found = done(nodes[0]!.pots) ? 0 : -1;

  for (let n = 0; n < nodes.length && found < 0; n++) {
    if (n > limit) return null;
    const node = nodes[n]!;
    occ.fill(0);
    node.pots.forEach((p) => (occ[p] = 1));
    flood(l, node.player, occ, seen, queue);
    const region = seen.slice();
    for (const pot of node.pots) {
      for (const d of DIRS) {
        const standing = neighbour(l, pot, OPPOSITE[d]);
        const to = neighbour(l, pot, d);
        if (standing < 0 || to < 0 || region[standing]! < 0 || !alive[to] || !l.floor[to] || occ[to]) continue;
        const pots = node.pots.map((p) => (p === pot ? to : p)).sort((a, b) => a - b);
        if (!l.target[to] && frozenSquare(l, new Set(pots), to)) continue;
        occ[pot] = 0;
        occ[to] = 1;
        const key = keyOf(pots, flood(l, pot, occ, seen, queue));
        occ[pot] = 1;
        occ[to] = 0;
        if (visited.has(key)) continue;
        visited.add(key);
        nodes.push({ pots, player: pot, parent: n, from: standing, dir: d });
        if (done(pots)) {
          found = nodes.length - 1;
          break;
        }
      }
      if (found >= 0) break;
    }
  }
  if (found < 0) return null;

  const pushes: Node[] = [];
  for (let i = found; i > 0; i = nodes[i]!.parent) pushes.push(nodes[i]!);
  pushes.reverse();
  const moves: Dir[] = [];
  let player = start.player;
  let pots = new Set(start.pots);
  for (const p of pushes) {
    moves.push(...walk(l, player, p.from, pots), p.dir);
    const pot = neighbour(l, p.from, p.dir);
    pots = new Set([...pots].map((c) => (c === pot ? neighbour(l, pot, p.dir) : c)));
    player = pot;
  }
  return moves;
}
