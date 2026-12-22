// Life Score logic: the Life step, the column to notes mapping, velocity, the spark
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import { CARD, MIDI, bassMidiOfRow, midiOfRow } from '../packages/tone-js/examples/life-score/data.ts';
import {
  advance,
  createGame,
  ensureBar,
  EMPTY_BARS,
  STILL_BARS,
  touched,
} from '../packages/tone-js/examples/life-score/game.ts';
import {
  cellAt,
  columnNotes,
  COLS,
  createBoard,
  population,
  ROWS,
  soup,
  stamp,
  STAMPS,
  step,
  velocityFor,
  type Board,
} from '../packages/tone-js/examples/life-score/life.ts';

const cells = (b: Board): string =>
  [...b.keys()]
    .filter((i) => b[i] === 1)
    .map((i) => `${Math.floor(i / COLS)},${i % COLS}`)
    .join(' ');
const from = (pts: [number, number][]): Board => {
  const b = createBoard();
  for (const [r, c] of pts) b[cellAt(r, c)] = 1;
  return b;
};

describe('the Life step', () => {
  it('a blinker oscillates with period two', () => {
    const a = from([[4, 5], [4, 6], [4, 7]]);
    const b = step(a, false).board;
    expect(cells(b)).toBe('3,6 4,6 5,6');
    expect(cells(step(b, false).board)).toBe(cells(a));
  });

  it('marks only the new cells as born', () => {
    const { born } = step(from([[4, 5], [4, 6], [4, 7]]), false);
    expect(cells(born)).toBe('3,6 5,6');
  });

  it('a glider translates by one cell diagonally every four generations', () => {
    const g = createBoard();
    stamp(g, STAMPS.glider, 1, 1);
    let b = g;
    for (let i = 0; i < 4; i++) b = step(b, true).board;
    const moved = createBoard();
    stamp(moved, STAMPS.glider, 2, 2);
    expect(cells(b)).toBe(cells(moved));
  });

  it('wraps around the edges only when asked', () => {
    const a = from([[0, 5], [0, 6], [0, 7]]);
    expect(population(step(a, false).board)).toBe(2);
    const w = step(a, true).board;
    expect(population(w)).toBe(3);
    expect(w[cellAt(ROWS - 1, 6)]).toBe(1);
  });

  it('a block is still, and a lone cell dies', () => {
    const blk = from([[2, 2], [2, 3], [3, 2], [3, 3]]);
    expect(cells(step(blk, false).board)).toBe(cells(blk));
    expect(population(step(from([[5, 5]]), true).board)).toBe(0);
  });
});

describe('column to notes', () => {
  it('lists live rows top to bottom', () => {
    const b = from([[8, 3], [1, 3], [4, 3], [2, 4]]);
    expect(columnNotes(b, 3).rows).toEqual([1, 4, 8]);
  });

  it('two bass-zone cells yield one bass note: the lowest', () => {
    const b = from([[7, 2], [9, 2], [2, 2]]);
    const col = columnNotes(b, 2);
    expect(col.bass).toBe(9);
    expect(col.rows).toEqual([2, 7, 9]);
  });

  it('three bass-zone cells still yield one, and none above the zone', () => {
    expect(columnNotes(from([[7, 0], [8, 0], [9, 0]]), 0).bass).toBe(9);
    expect(columnNotes(from([[6, 0], [1, 0]]), 0).bass).toBeNull();
    expect(columnNotes(createBoard(), 0)).toEqual({ rows: [], bass: null });
  });

  it('the bass is an octave under its cell, in the scale', () => {
    expect(midiOfRow(ROWS - 1)).toBe(MIDI[0]);
    expect(midiOfRow(0)).toBe(MIDI[ROWS - 1]);
    expect(bassMidiOfRow(9)).toBe(MIDI[0]! - 12);
  });
});

describe('velocity', () => {
  it('falls with the number of notes and keeps power constant', () => {
    for (let n = 1; n < 10; n++) expect(velocityFor(n + 1, false)).toBeLessThan(velocityFor(n, false));
    expect(10 * velocityFor(10, false) ** 2).toBeCloseTo(velocityFor(1, false) ** 2, 6);
  });

  it('accents births and never exceeds one', () => {
    for (let n = 1; n <= 10; n++) {
      expect(velocityFor(n, true)).toBeGreaterThan(velocityFor(n, false));
      expect(velocityFor(n, true)).toBeLessThanOrEqual(1);
    }
  });
});

describe('the bar line and the spark', () => {
  it('advances once per bar however many callbacks ask', () => {
    const g = createGame(from([[4, 5], [4, 6], [4, 7]]), seeded(1));
    ensureBar(g, 1);
    ensureBar(g, 1);
    expect(cells(g.board)).toBe('3,6 4,6 5,6');
    ensureBar(g, 2);
    expect(cells(g.board)).toBe('4,5 4,6 4,7');
  });

  it('seeds a spark when the board is empty for a couple of bars', () => {
    const g = createGame(createBoard(), seeded(7));
    advance(g);
    expect(population(g.board)).toBe(0);
    expect(advance(g)).not.toBeNull();
    expect(population(g.board)).toBeGreaterThan(0);
    expect(population(g.born)).toBeGreaterThan(0);
    expect(EMPTY_BARS).toBe(2);
  });

  it('seeds a spark when the board freezes into still lifes or blinkers', () => {
    const g = createGame(from([[2, 2], [2, 3], [3, 2], [3, 3]]), seeded(3), false);
    let sparked = 0;
    for (let i = 0; i < STILL_BARS; i++) if (advance(g)) sparked++;
    expect(sparked).toBe(1);
    const b = createGame(from([[4, 5], [4, 6], [4, 7]]), seeded(3), false);
    let n = 0;
    for (let i = 0; i < STILL_BARS + 1; i++) if (advance(b)) n++;
    expect(n).toBe(1);
  });

  it('records which bar sparked, and a touch resets the count', () => {
    const g = createGame(createBoard(), seeded(5));
    ensureBar(g, 3);
    expect(g.sparked?.bar).toBe(2);
    touched(g);
    expect(g.quiet).toBe(0);
  });

  it('a busy board is left alone', () => {
    const g = createGame(soup(CARD.seed, CARD.density), seeded(9));
    let sparks = 0;
    for (let i = 0; i < 6; i++) if (advance(g)) sparks++;
    expect(sparks).toBe(0);
  });

  it('the card soup has a living, changing board across its six bars', () => {
    const g = createGame(soup(CARD.seed, CARD.density), seeded(9));
    for (let bar = 0; bar < 6; bar++) {
      expect(population(g.board)).toBeGreaterThan(8);
      expect(columnNotes(g.board, 0).rows.length + columnNotes(g.board, 5).rows.length).toBeGreaterThan(0);
      ensureBar(g, bar + 1);
    }
  });
});
