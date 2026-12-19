// One player move resolved on the board: swap, clear, specials, fall, refill, cascade (no Phaser)
import {
  type Board, type Fill, type Move, type Special, KINDS, adjacent, cloneBoard, collapse, findMatches, hasMove,
  isValidSwap, refill, reshuffle, swap, xOf, yOf, type Match,
} from './board.ts';
import type { Bag, Rng } from './rng.ts';

export interface Cleared {
  i: number;
  kind: number;
  special: Special;
}

export interface Spawn {
  i: number;
  kind: number;
  special: Special;
  /** The cleared cells that merge into it. */
  from: number[];
}

export interface Clear {
  cleared: Cleared[];
  spawned: Spawn[];
  sandBroken: number[];
  /** Creatures cleared per kind (a spawn's own cell counts). */
  counts: number[];
  points: number;
}

export interface Step {
  chain: number;
  clear: Clear;
  moves: Move[];
  fills: Fill[];
}

export interface Turn {
  a: number;
  c: number;
  steps: Step[];
  reshuffled: boolean;
}

/** Adds everything the specials in `set` sweep up, and what those sweep up in turn. */
function expand(b: Board, set: Set<number>): void {
  const queue = [...set];
  const add = (j: number): void => {
    if (b.cells[j] && !set.has(j)) {
      set.add(j);
      queue.push(j);
    }
  };
  while (queue.length) {
    const i = queue.pop()!;
    const cell = b.cells[i];
    if (!cell || cell.special === 'none') continue;
    const x = xOf(b, i);
    const y = yOf(b, i);
    if (cell.special === 'row') for (let n = 0; n < b.w; n++) add(y * b.w + n);
    if (cell.special === 'col') for (let n = 0; n < b.h; n++) add(n * b.w + x);
    if (cell.special === 'bomb') {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (x + dx >= 0 && x + dx < b.w && y + dy >= 0 && y + dy < b.h) add((y + dy) * b.w + x + dx);
        }
      }
    }
    if (cell.special === 'whirl') b.cells.forEach((c, j) => c && c.kind === cell.kind && add(j));
  }
}

/** The cells a swap triggers outright: a whirl takes every creature of the kind it moved against. */
export function forcedFor(b: Board, a: number, c: number): number[] {
  const ca = b.cells[a];
  const cc = b.cells[c];
  if (!ca || !cc) return [];
  if (ca.special === 'whirl' && cc.special === 'whirl') return b.cells.flatMap((x, i) => (x ? [i] : []));
  const [whirl, other] = ca.special === 'whirl' ? [a, cc] : cc.special === 'whirl' ? [c, ca] : [-1, ca];
  if (whirl < 0) return [];
  return b.cells.flatMap((x, i) => (x && (i === whirl || x.kind === other.kind) ? [i] : []));
}

/** Clears `matches` and `forced` cells (and what specials sweep up), leaving holes; spawns specials. */
export function clearStep(b: Board, matches: Match[], forced: number[], chain: number): Clear {
  const set = new Set<number>([...matches.flatMap((m) => m.cells), ...forced]);
  expand(b, set);
  const spawnAt = new Map<number, Match>();
  for (const m of matches) if (m.special !== 'none') spawnAt.set(m.at, m);
  const counts = Array.from({ length: KINDS }, () => 0);
  const cleared: Cleared[] = [];
  const sandBroken: number[] = [];
  for (const i of set) {
    const cell = b.cells[i]!;
    counts[cell.kind]!++;
    if (b.sand[i]) {
      b.sand[i] = false;
      sandBroken.push(i);
    }
    if (!spawnAt.has(i)) cleared.push({ i, kind: cell.kind, special: cell.special });
  }
  for (const i of set) b.cells[i] = null;
  const spawned: Spawn[] = [];
  for (const [i, m] of spawnAt) {
    b.cells[i] = { kind: m.kind, special: m.special };
    spawned.push({ i, kind: m.kind, special: m.special, from: m.cells.filter((c) => c !== i && set.has(c)) });
  }
  const points = (set.size * 10 + spawned.length * 30) * chain;
  return { cleared, spawned, sandBroken, counts, points };
}

/** What a swap would clear first, without changing `b`; null when it is not a legal move. */
export function previewClear(b: Board, a: number, c: number): Clear | null {
  if (!isValidSwap(b, a, c)) return null;
  const t = cloneBoard(b);
  swap(t, a, c);
  return clearStep(t, findMatches(t, [a, c]), forcedFor(t, a, c), 1);
}

/**
 * Plays a swap to the end: the swap, then every clear, fall and refill until the board is still,
 * then a reshuffle if no move is left. Null (and `b` untouched) when the swap is not legal.
 */
export function playSwap(b: Board, a: number, c: number, bag: Bag, rng: Rng): Turn | null {
  if (!adjacent(b, a, c) || !isValidSwap(b, a, c)) return null;
  swap(b, a, c);
  let forced = forcedFor(b, a, c);
  const steps: Step[] = [];
  for (let chain = 1; chain < 40; chain++) {
    const matches = findMatches(b, chain === 1 ? [a, c] : []);
    if (matches.length === 0 && forced.length === 0) break;
    const clear = clearStep(b, matches, forced, chain);
    forced = [];
    const moves = collapse(b);
    const fills = refill(b, bag);
    steps.push({ chain, clear, moves, fills });
  }
  const reshuffled = !hasMove(b);
  if (reshuffled) reshuffle(b, rng);
  return { a, c, steps, reshuffled };
}
