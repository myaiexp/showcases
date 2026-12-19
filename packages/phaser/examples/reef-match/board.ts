// The match-three board: cells, line detection, specials, gravity, refill, dead-board checks (no Phaser)
import { type Bag, type Rng, makeBag, shuffle } from './rng.ts';

export const W = 8;
export const H = 8;
export const KINDS = 6;

/** What a cell does when it clears: row and col sweep a line, bomb a 3x3, whirl every creature of its kind. */
export type Special = 'none' | 'row' | 'col' | 'bomb' | 'whirl';

export interface Cell {
  kind: number;
  special: Special;
}

export interface Board {
  w: number;
  h: number;
  cells: (Cell | null)[];
  /** Sand tiles under creatures; clearing a creature on one breaks it. */
  sand: boolean[];
}

export interface Match {
  kind: number;
  cells: number[];
  special: Special;
  /** Where the special is born (the swapped cell when it is in the line). */
  at: number;
}

export interface Move {
  from: number;
  to: number;
}

export interface Fill {
  i: number;
  kind: number;
}

export const xOf = (b: Board, i: number): number => i % b.w;
export const yOf = (b: Board, i: number): number => Math.floor(i / b.w);

export function emptyBoard(w = W, h = H): Board {
  return { w, h, cells: Array.from({ length: w * h }, () => null), sand: Array.from({ length: w * h }, () => false) };
}

export function cloneBoard(b: Board): Board {
  return { ...b, cells: b.cells.map((c) => (c ? { ...c } : null)), sand: [...b.sand] };
}

export function adjacent(b: Board, a: number, c: number): boolean {
  return Math.abs(xOf(b, a) - xOf(b, c)) + Math.abs(yOf(b, a) - yOf(b, c)) === 1;
}

interface Run {
  cells: number[];
  horizontal: boolean;
}

function runsOf(b: Board): Run[] {
  const runs: Run[] = [];
  for (const horizontal of [true, false]) {
    const outer = horizontal ? b.h : b.w;
    const inner = horizontal ? b.w : b.h;
    for (let o = 0; o < outer; o++) {
      let cur: number[] = [];
      let kind = -1;
      const flush = (): void => {
        if (cur.length >= 3) runs.push({ cells: cur, horizontal });
        cur = [];
      };
      for (let n = 0; n < inner; n++) {
        const i = horizontal ? o * b.w + n : n * b.w + o;
        const k = b.cells[i]?.kind ?? -1;
        if (k !== kind || k < 0) flush();
        kind = k;
        if (k >= 0) cur.push(i);
      }
      flush();
    }
  }
  return runs;
}

/**
 * Every group of lines on the board: a run of three clears, four makes a current (row or col),
 * five a whirl, and a horizontal and a vertical run sharing a cell (L, T, +) make a bomb.
 * `pivots` (the swapped cells) are where a special prefers to appear.
 */
export function findMatches(b: Board, pivots: number[] = []): Match[] {
  const runs = runsOf(b);
  const group = runs.map((_, i) => i);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i]!)));
  for (let i = 0; i < runs.length; i++) {
    for (let j = i + 1; j < runs.length; j++) {
      if (runs[i]!.cells.some((c) => runs[j]!.cells.includes(c))) group[root(j)] = root(i);
    }
  }
  const byRoot = new Map<number, Run[]>();
  runs.forEach((r, i) => byRoot.set(root(i), [...(byRoot.get(root(i)) ?? []), r]));
  const out: Match[] = [];
  for (const rs of byRoot.values()) {
    const cells = [...new Set(rs.flatMap((r) => r.cells))];
    const longest = rs.reduce((a, r) => (r.cells.length > a.cells.length ? r : a));
    let special: Special = 'none';
    let at = longest.cells[Math.floor((longest.cells.length - 1) / 2)]!;
    if (longest.cells.length >= 5) special = 'whirl';
    else if (rs.some((r) => r.horizontal) && rs.some((r) => !r.horizontal)) {
      special = 'bomb';
      at = cells.find((c) => rs.filter((r) => r.cells.includes(c)).length > 1) ?? at;
    } else if (longest.cells.length === 4) special = longest.horizontal ? 'row' : 'col';
    const pivot = pivots.find((p) => cells.includes(p));
    if (pivot != null && special !== 'bomb') at = pivot;
    out.push({ kind: b.cells[cells[0]!]!.kind, cells, special, at });
  }
  return out;
}

export function swap(b: Board, a: number, c: number): void {
  [b.cells[a], b.cells[c]] = [b.cells[c]!, b.cells[a]!];
}

/** A swap is valid between neighbours when it makes a line, or when it moves a whirl. */
export function isValidSwap(b: Board, a: number, c: number): boolean {
  const ca = b.cells[a];
  const cc = b.cells[c];
  if (!ca || !cc || !adjacent(b, a, c)) return false;
  if (ca.special === 'whirl' || cc.special === 'whirl') return true;
  swap(b, a, c);
  const ok = findMatches(b).length > 0;
  swap(b, a, c);
  return ok;
}

/** Drops creatures into holes below them; returns each creature that moved. */
export function collapse(b: Board): Move[] {
  const moves: Move[] = [];
  for (let x = 0; x < b.w; x++) {
    let dest = b.h - 1;
    for (let y = b.h - 1; y >= 0; y--) {
      const i = y * b.w + x;
      const cell = b.cells[i];
      if (!cell) continue;
      const to = dest * b.w + x;
      if (to !== i) {
        b.cells[to] = cell;
        b.cells[i] = null;
        moves.push({ from: i, to });
      }
      dest--;
    }
  }
  return moves;
}

/** True when putting `kind` at `i` would complete a line of three with the creatures around it. */
function makesLine(b: Board, i: number, kind: number): boolean {
  const x = xOf(b, i);
  const y = yOf(b, i);
  const run = (dx: number, dy: number): number => {
    let n = 0;
    while (true) {
      const nx = x + dx * (n + 1);
      const ny = y + dy * (n + 1);
      if (nx < 0 || ny < 0 || nx >= b.w || ny >= b.h || b.cells[ny * b.w + nx]?.kind !== kind) return n;
      n++;
    }
  };
  return run(-1, 0) + run(1, 0) >= 2 || run(0, -1) + run(0, 1) >= 2;
}

/** Fills every hole from the bag, never completing a line; returns what was placed. */
export function refill(b: Board, bag: Bag): Fill[] {
  const fills: Fill[] = [];
  for (let i = 0; i < b.cells.length; i++) {
    if (b.cells[i]) continue;
    let kind = bag.draw();
    for (let tries = 0; tries < KINDS * 2 && makesLine(b, i, kind); tries++) kind = bag.draw();
    if (makesLine(b, i, kind)) kind = Array.from({ length: KINDS }, (_, k) => k).find((k) => !makesLine(b, i, k)) ?? kind;
    b.cells[i] = { kind, special: 'none' };
    fills.push({ i, kind });
  }
  return fills;
}

export function validSwaps(b: Board): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < b.cells.length; i++) {
    if (xOf(b, i) < b.w - 1 && isValidSwap(b, i, i + 1)) out.push([i, i + 1]);
    if (yOf(b, i) < b.h - 1 && isValidSwap(b, i, i + b.w)) out.push([i, i + b.w]);
  }
  return out;
}

export function hasMove(b: Board): boolean {
  return validSwaps(b).length > 0;
}

/** Mixes the creatures (specials travel with theirs) until nothing is ready to clear and a move exists. */
export function reshuffle(b: Board, rng: Rng): void {
  const cells = b.cells.filter((c): c is Cell => c != null);
  const idx = b.cells.flatMap((c, i) => (c ? [i] : []));
  for (let attempt = 0; attempt < 80; attempt++) {
    const mixed = shuffle([...cells], rng);
    idx.forEach((i, n) => (b.cells[i] = mixed[n]!));
    if (findMatches(b).length === 0 && hasMove(b)) return;
  }
  // Rare: rebuild from a fresh bag (specials are dropped) until the board is playable.
  const bag = makeBag(rng, KINDS);
  do {
    for (const i of idx) b.cells[i] = null;
    refill(b, bag);
  } while (!hasMove(b));
}

/** A fresh board with no ready line and at least one move. */
export function newBoard(rng: Rng, sand: number[] = [], w = W, h = H): Board {
  const b = emptyBoard(w, h);
  const bag = makeBag(rng, KINDS);
  do {
    b.cells.fill(null);
    refill(b, bag);
  } while (!hasMove(b));
  for (const i of sand) b.sand[i] = true;
  return b;
}
