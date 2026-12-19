// Reef's board and level models: lines, specials, gravity, refill, reshuffle, goals
import { describe, expect, it } from 'vitest';
import {
  type Board, emptyBoard, findMatches, collapse, refill, hasMove, reshuffle, newBoard, isValidSwap, KINDS, W, H,
} from '../packages/phaser/examples/reef-match/board.ts';
import { makeBag, makeRng } from '../packages/phaser/examples/reef-match/rng.ts';
import { clearStep, playSwap, previewClear } from '../packages/phaser/examples/reef-match/turn.ts';
import { applyTurn, goalValue, levelFor, startProgress, status } from '../packages/phaser/examples/reef-match/levels.ts';

/** A board from rows of digits; '.' is a hole. */
function boardOf(rows: string[]): Board {
  const b = emptyBoard(rows[0]!.length, rows.length);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== '.') b.cells[y * b.w + x] = { kind: Number(ch), special: 'none' };
    }),
  );
  return b;
}

/** A 5x5 board with no two equal neighbours (kinds 0-4), then `marks` (kind 5) laid over it. */
function quiet(marks: [number, number][]): Board {
  const b = boardOf(['01234', '12340', '23401', '34012', '40123']);
  for (const [x, y] of marks) b.cells[y * 5 + x] = { kind: 5, special: 'none' };
  return b;
}

describe('matches', () => {
  it('finds nothing on a quiet board', () => {
    expect(findMatches(quiet([]))).toHaveLength(0);
  });

  it('finds a row and a column of three', () => {
    expect(findMatches(quiet([[0, 0], [1, 0], [2, 0]])).map((m) => m.cells)).toEqual([[0, 1, 2]]);
    const col = findMatches(quiet([[4, 1], [4, 2], [4, 3]]));
    expect(col).toHaveLength(1);
    expect(col[0]!.cells.sort((x, y) => x - y)).toEqual([9, 14, 19]);
    expect(col[0]!.special).toBe('none');
  });

  it('four make a current along the line, five a whirl', () => {
    expect(findMatches(quiet([[0, 0], [1, 0], [2, 0], [3, 0]]))[0]!.special).toBe('row');
    expect(findMatches(quiet([[2, 0], [2, 1], [2, 2], [2, 3]]))[0]!.special).toBe('col');
    expect(findMatches(quiet([[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]]))[0]!.special).toBe('whirl');
  });

  it('an L, a T and a plus make a bomb at the crossing', () => {
    const l = findMatches(quiet([[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]]));
    expect(l).toHaveLength(1);
    expect(l[0]!.special).toBe('bomb');
    expect(l[0]!.at).toBe(0);
    const t = findMatches(quiet([[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]]));
    expect(t[0]!.special).toBe('bomb');
    expect(t[0]!.at).toBe(1);
    const plus = findMatches(quiet([[1, 2], [2, 2], [3, 2], [2, 1], [2, 3]]));
    expect(plus[0]!.special).toBe('bomb');
    expect(plus[0]!.at).toBe(12);
  });

  it('a special prefers the swapped cell', () => {
    const m = findMatches(quiet([[0, 0], [1, 0], [2, 0], [3, 0]]), [3]);
    expect(m[0]!.at).toBe(3);
  });
});

describe('swaps', () => {
  it('rejects swaps that line nothing up and non-neighbours', () => {
    const b = boardOf(['0123', '2301', '1230', '3012']);
    expect(isValidSwap(b, 0, 1)).toBe(false);
    expect(isValidSwap(b, 0, 5)).toBe(false);
    expect(playSwap(b, 0, 1, makeBag(makeRng(1), KINDS), makeRng(1))).toBeNull();
  });

  it('accepts a swap that makes a line and clears it', () => {
    // swapping (2,0) and (2,1) lines up three 0s in row 1? build: row0 1 2 3 / row1 0 0 ... 
    const d = boardOf(['0012', '1204', '2341', '3412']);
    d.cells[2] = { kind: 1, special: 'none' };
    d.cells[6] = { kind: 0, special: 'none' };
    expect(isValidSwap(d, 2, 6)).toBe(true);
    const turn = playSwap(d, 2, 6, makeBag(makeRng(3), KINDS), makeRng(3))!;
    expect(turn.steps.length).toBeGreaterThan(0);
    expect(turn.steps[0]!.clear.counts[0]).toBeGreaterThanOrEqual(3);
  });

  it('a whirl swapped with a neighbour clears that kind', () => {
    const b = newBoard(makeRng(9));
    const kind = b.cells[1]!.kind;
    b.cells[0] = { kind: (kind + 1) % KINDS, special: 'whirl' };
    const count = b.cells.filter((c) => c?.kind === kind).length;
    const clear = previewClear(b, 0, 1)!;
    expect(clear.cleared.filter((c) => c.kind === kind).length).toBe(count);
  });

  it('a current sweeps its row, a bomb its 3x3', () => {
    const b = newBoard(makeRng(4));
    b.cells[W * 3 + 3] = { kind: 0, special: 'row' };
    const row = clearStep(b, [{ kind: 0, cells: [W * 3 + 3], special: 'none', at: W * 3 + 3 }], [], 1);
    expect(row.cleared.filter((c) => Math.floor(c.i / W) === 3)).toHaveLength(W);
    const b2 = newBoard(makeRng(4));
    b2.cells[W * 3 + 3] = { kind: 0, special: 'bomb' };
    const bomb = clearStep(b2, [{ kind: 0, cells: [W * 3 + 3], special: 'none', at: W * 3 + 3 }], [], 1);
    expect(bomb.cleared).toHaveLength(9);
  });
});

describe('gravity and refill', () => {
  it('collapse leaves no hole under a creature', () => {
    const rng = makeRng(5);
    const b = newBoard(rng);
    for (let i = 0; i < b.cells.length; i++) if (rng.next() < 0.4) b.cells[i] = null;
    collapse(b);
    for (let x = 0; x < W; x++) {
      let seen = false;
      for (let y = 0; y < H; y++) {
        const c = b.cells[y * W + x];
        if (c) seen = true;
        else expect(seen).toBe(false);
      }
    }
  });

  it('refill fills every hole and never makes a ready line', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = makeRng(seed);
      const b = newBoard(rng);
      const bag = makeBag(rng, KINDS);
      for (let i = 0; i < b.cells.length; i++) if (rng.next() < 0.35) b.cells[i] = null;
      collapse(b);
      const fills = new Set(refill(b, bag).map((f) => f.i));
      expect(b.cells.every((c) => c)).toBe(true);
      // Gravity can leave lines among old creatures; refill must add none of its own.
      for (const m of findMatches(b)) expect(m.cells.some((i) => fills.has(i))).toBe(false);
    }
  });

  it('new boards are quiet and playable', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const b = newBoard(makeRng(seed));
      expect(findMatches(b)).toHaveLength(0);
      expect(hasMove(b)).toBe(true);
    }
  });
});

describe('reshuffle', () => {
  it('always leaves a move and no ready line', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = makeRng(seed);
      // A dead board: a checker of two kinds in a 3-wide pattern has no swap that lines up.
      const b = boardOf(['01230123', '23012301', '01230123', '23012301', '01230123', '23012301', '01230123', '23012301']);
      reshuffle(b, rng);
      expect(findMatches(b)).toHaveLength(0);
      expect(hasMove(b)).toBe(true);
    }
  });
});

describe('a played game', () => {
  it('keeps the board full and quiet turn after turn', () => {
    const rng = makeRng(11);
    const b = newBoard(rng);
    const bag = makeBag(rng, KINDS);
    for (let n = 0; n < 60; n++) {
      const swaps = [] as [number, number][];
      for (let i = 0; i < b.cells.length; i++) {
        if (i % W < W - 1 && isValidSwap(b, i, i + 1)) swaps.push([i, i + 1]);
      }
      const pick = swaps[rng.int(swaps.length)] ?? [0, 1];
      const t = playSwap(b, pick[0], pick[1], bag, rng);
      if (!t) continue;
      expect(b.cells.every((c) => c)).toBe(true);
      expect(findMatches(b)).toHaveLength(0);
      expect(hasMove(b)).toBe(true);
    }
  });
});

describe('levels', () => {
  it('has six handmade levels then endless generated ones', () => {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 20, 200]) {
      const l = levelFor(n);
      expect(l.n).toBe(n);
      expect(l.moves).toBeGreaterThan(0);
      expect(l.goals.length).toBeGreaterThan(0);
      expect(l.sand.every((i) => i >= 0 && i < W * H)).toBe(true);
    }
    expect(levelFor(9)).toEqual(levelFor(9));
  });

  it('tracks goals and ends on the move budget', () => {
    const l = levelFor(1);
    let p = startProgress(l);
    expect(status(l, p)).toBe('play');
    const crabs = (n: number) => ({ a: 0, c: 1, reshuffled: false, steps: [{ chain: 1, moves: [], fills: [], clear: { cleared: [], spawned: [], sandBroken: [], counts: [0, 0, 0, n, 0, 0], points: n * 10 } }] });
    p = applyTurn(p, crabs(5));
    expect(p.movesLeft).toBe(l.moves - 1);
    expect(goalValue(l.goals[0]!, p)).toBe(5);
    p = applyTurn(p, crabs(20));
    expect(status(l, p)).toBe('won');
    let q = startProgress(l);
    for (let i = 0; i < l.moves; i++) q = applyTurn(q, crabs(0));
    expect(status(l, q)).toBe('lost');
  });

  it('counts broken sand', () => {
    const b = newBoard(makeRng(2), levelFor(3).sand);
    const bag = makeBag(makeRng(2), KINDS);
    const rng = makeRng(2);
    let sand = b.sand.filter(Boolean).length;
    const start = sand;
    for (let n = 0; n < 12 && sand > 0; n++) {
      for (let i = 0; i < b.cells.length - 1; i++) {
        if (i % W < W - 1 && isValidSwap(b, i, i + 1)) {
          const t = playSwap(b, i, i + 1, bag, rng)!;
          const broken = t.steps.reduce((s, st) => s + st.clear.sandBroken.length, 0);
          expect(b.sand.filter(Boolean).length).toBe(sand - broken);
          sand -= broken;
          break;
        }
      }
    }
    expect(sand).toBeLessThanOrEqual(start);
  });
});
