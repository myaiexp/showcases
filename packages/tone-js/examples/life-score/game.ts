// Life Score game state (Tone-free): the board, its generations and the spark that keeps it alive
import { COLS, createBoard, population, ROWS, sameBoard, step, stamp, STAMPS, type Board, type StampName } from './life.ts';

/** Bars of an unchanging board (still lifes, blinkers) before a spark, and of an empty one. */
export const STILL_BARS = 4;
export const EMPTY_BARS = 2;

export interface Game {
  board: Board;
  /** Cells that came alive in the latest generation (or by a spark). */
  born: Board;
  wrap: boolean;
  rand: () => number;
  /** Board before the current one, for spotting period-2 oscillators. */
  prev: Board | null;
  quiet: number;
  /** Generations applied on the bars since the transport started. */
  applied: number;
  /** The latest spark and the bar it landed on. */
  sparked: { bar: number; name: StampName } | null;
}

export function createGame(board: Board, rand: () => number, wrap = true): Game {
  return { board, born: createBoard(), wrap, rand, prev: null, quiet: 0, applied: 0, sparked: null };
}

/** The board changed by hand or replaced: forget the stillness count. */
export function touched(g: Game): void {
  g.prev = null;
  g.quiet = 0;
}

/** Seeds a small glider or R-pentomino somewhere new; those cells count as births. */
export function spark(g: Game): StampName {
  const name: StampName = g.rand() < 0.55 ? 'glider' : 'rpentomino';
  const shape = STAMPS[name];
  const r0 = Math.floor(g.rand() * (ROWS - shape.length + 1));
  const c0 = Math.floor(g.rand() * (COLS - 3 + 1));
  const fresh = stamp(g.board, shape, r0, c0);
  for (const i of fresh) g.born[i] = 1;
  return name;
}

/** One generation; returns the spark's shape when the board had been still or empty too long. */
export function advance(g: Game): StampName | null {
  const { board, born } = step(g.board, g.wrap);
  const still = sameBoard(board, g.board) || (g.prev !== null && sameBoard(board, g.prev));
  g.prev = g.board;
  g.board = board;
  g.born = born;
  g.quiet = still ? g.quiet + 1 : 0;
  const limit = population(board) === 0 ? EMPTY_BARS : STILL_BARS;
  if (g.quiet < limit) return null;
  g.quiet = 0;
  g.prev = null;
  return spark(g);
}

/** Brings the board up to bar `bar` (bar 0 plays the board as it is). Idempotent: the bar line may reach it twice. */
export function ensureBar(g: Game, bar: number): void {
  while (g.applied < bar) {
    g.applied++;
    const name = advance(g);
    if (name) g.sparked = { bar: g.applied, name };
  }
}
