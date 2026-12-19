// Greenhouse model: pushes obey the walls, undo is exact, every level solves within its par
import { describe, expect, it } from 'vitest';
import { GLYPHS, rowsOf } from '../packages/phaser/examples/greenhouse/glyphs.ts';
import { LEVELS, levelPoints, totalPoints } from '../packages/phaser/examples/greenhouse/levels.ts';
import { solve } from '../packages/phaser/examples/greenhouse/solve.ts';
import { isSolved, parse, play, step, undo, type Dir } from '../packages/phaser/examples/greenhouse/sokoban.ts';

describe('greenhouse rules', () => {
  const room = parse(['#####', '#@$-#', '#-$-#', '#####']);

  it('moves the gardener and counts a step', () => {
    const s = step(room, 'D')!;
    expect(s.player).toBe(2 * 5 + 1);
    expect(s.moves).toBe(1);
    expect(s.push).toBeNull();
  });

  it('pushes a pot one cell and records which', () => {
    const s = step(room, 'R')!;
    expect(s.pots).toEqual([8, 12]);
    expect(s.push).toEqual({ pot: 0, from: 7, to: 8 });
    expect(s.pushes).toBe(1);
  });

  it('refuses a pot into a wall, another pot, and a gardener into a wall', () => {
    expect(step(step(room, 'R')!, 'R')).toBeNull();
    expect(step(room, 'U')).toBeNull();
    expect(step(room, 'L')).toBeNull();
    const stacked = parse(['#####', '#@$$#', '#####']);
    expect(step(stacked, 'R')).toBeNull();
  });

  it('undo gives back the exact earlier state', () => {
    const a = step(room, 'R')!;
    const b = step(a, 'L')!;
    expect(undo(b)).toBe(a);
    expect(undo(undo(b)!)).toBe(room);
    expect(undo(room)).toBeNull();
    expect(a.pots).toEqual([8, 12]);
    expect(room.pots).toEqual([7, 12]);
  });

  it('is solved when every pot is on a target', () => {
    expect(isSolved(parse(['#####', '#@*-#', '#####']))).toBe(true);
    expect(isSolved(play(parse(['######', '#@$-.#', '######']), ['R', 'R'])!)).toBe(true);
  });
});

describe('greenhouse levels', () => {
  it('has ten levels, all inside 12 by 10', () => {
    expect(LEVELS).toHaveLength(10);
    for (const l of LEVELS) {
      expect(l.map.length).toBeLessThanOrEqual(10);
      expect(Math.max(...l.map.map((r) => r.length))).toBeLessThanOrEqual(12);
      const s = parse(l.map);
      expect(s.pots.length).toBe(s.layout.target.filter(Boolean).length);
    }
  });

  it.each(LEVELS.map((l) => [l.name, l] as const))('%s solves within its par', (_n, l) => {
    const start = parse(l.map);
    const moves = solve(start);
    expect(moves).not.toBeNull();
    expect(moves!.length).toBeLessThanOrEqual(l.par);
    expect(moves!.length).toBeGreaterThan(l.par - 4);
    expect(isSolved(play(start, moves!)!)).toBe(true);
    expect(l.solution, 'the stored solution is the solver\'s').toBe(moves!.join(''));
  }, 60_000);

  it.each(LEVELS.map((l) => [l.name, l] as const))('%s: the stored solution replays to a win', (_n, l) => {
    const end = play(parse(l.map), [...l.solution] as Dir[]);
    expect(end).not.toBeNull();
    expect(isSolved(end!)).toBe(true);
    expect(l.solution.length).toBeLessThanOrEqual(l.par);
  });

  it('scores 100 at par, less over it, never under 20', () => {
    expect(levelPoints(17, 17)).toBe(100);
    expect(levelPoints(10, 17)).toBe(100);
    expect(levelPoints(27, 17)).toBe(90);
    expect(levelPoints(500, 17)).toBe(20);
    expect(totalPoints(LEVELS.map(() => null))).toBe(0);
    expect(totalPoints(LEVELS.map((l) => l.par))).toBe(1000);
  });
});

describe('greenhouse pixel font', () => {
  it('has seven rows of five bits for every glyph', () => {
    for (const [ch, g] of Object.entries(GLYPHS)) {
      expect(g, ch).toMatch(/^[0-9a-f]{14}$/);
      expect(rowsOf(ch).every((r) => r < 32), ch).toBe(true);
    }
  });
});
