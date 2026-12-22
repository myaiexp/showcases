// Undercroft: floors are connected, field of view respects walls, the rules and the autopilot work
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import { WALL, allFloorCells, generateFloor, idx, reachable, tileAt, FLOOR } from '../packages/textmode-js/examples/undercroft/dungeon.ts';
import { shadowcast } from '../packages/textmode-js/examples/undercroft/fov.ts';
import { newGame, step, type Game } from '../packages/textmode-js/examples/undercroft/game.ts';
import { createPilot, pathTo } from '../packages/textmode-js/examples/undercroft/pilot.ts';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

describe('floors', () => {
  it.each(range(20))('seed %i is connected', (seed) => {
    for (const depth of [1, 4]) {
      const floor = generateFloor(seed, 72, 44, depth);
      expect(reachable(floor, floor.start)).toEqual(allFloorCells(floor));
      expect(reachable(floor, floor.start)).toContain(idx(floor, floor.stair.x, floor.stair.y));
    }
  });

  it('is the same floor for the same seed, and a different one otherwise', () => {
    expect(generateFloor(5).tiles).toEqual(generateFloor(5).tiles);
    expect(generateFloor(5).tiles).not.toEqual(generateFloor(6).tiles);
  });

  it.each(range(20))('seed %i places its extras on open floor', (seed) => {
    const f = generateFloor(seed);
    expect(f.rooms.length).toBeGreaterThanOrEqual(5);
    expect(f.wanderers.length).toBeGreaterThanOrEqual(3);
    expect(f.wanderers.length).toBeLessThanOrEqual(6);
    for (const p of [...f.gold, ...f.wanderers]) expect(tileAt(f, p.x, p.y)).toBe(FLOOR);
    for (const p of f.wanderers) expect(Math.abs(p.x - f.start.x) + Math.abs(p.y - f.start.y)).toBeGreaterThan(3);
    for (const b of f.braziers) expect(tileAt(f, b.x, b.y)).not.toBe(FLOOR);
  });
});

describe('field of view', () => {
  const seenFrom = (rows: string[], ox: number, oy: number, radius = 10): Set<string> => {
    const blocks = (x: number, y: number): boolean => (rows[y]?.[x] ?? '#') === '#';
    const out = new Set<string>();
    shadowcast(ox, oy, radius, blocks, (x, y) => void (x >= 0 && y >= 0 && y < rows.length && x < rows[0]!.length && out.add(`${x},${y}`)));
    return out;
  };

  it('does not see through a wall', () => {
    const rows = ['#########', '#...#...#', '#...#...#', '#...#...#', '#########'];
    const seen = seenFrom(rows, 2, 2);
    expect(seen.has('3,2')).toBe(true);
    expect(seen.has('4,2')).toBe(true);
    for (const x of [5, 6, 7]) expect(seen.has(`${x},2`)).toBe(false);
  });

  it('sees a whole convex room from inside, walls included', () => {
    const rows = ['#######', '#.....#', '#.....#', '#.....#', '#######'];
    for (const [ox, oy] of [[1, 1], [3, 2], [5, 3], [1, 3]] as const) {
      const seen = seenFrom(rows, ox, oy);
      for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[0]!.length; x++) expect(seen.has(`${x},${y}`), `${x},${y} from ${ox},${oy}`).toBe(true);
    }
  });

  it('sees through a gap in the wall', () => {
    const rows = ['#########', '#...#...#', '#.......#', '#...#...#', '#########'];
    expect(seenFrom(rows, 2, 2).has('6,2')).toBe(true);
    expect(seenFrom(rows, 2, 1).has('6,1')).toBe(false);
  });
});

describe('rules', () => {
  const fresh = (seed = 3): Game => newGame(seed, seeded(seed + 1));

  it('walks, bumps walls without spending a turn and picks up gold', () => {
    const g = fresh();
    const [wx, wy] = (() => {
      for (const d of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) if (tileAt(g.floor, g.x + d[0], g.y + d[1]) === WALL) return d;
      return [0, 0] as const;
    })();
    const turn = g.turn;
    if (wx || wy) expect(step(g, wx, wy)).toBe(false);
    expect(g.turn).toBe(turn);
    g.goldAt.set(idx(g.floor, g.x + 1, g.y), 5);
    expect(step(g, 1, 0)).toBe(true);
    expect(g.gold).toBe(5);
  });

  it('descends when the stair is stepped on', () => {
    const g = fresh();
    const to = pathTo({ ...g, seen: g.seen.fill(1) } as Game, g.floor.stair)!;
    expect(to.length).toBeGreaterThan(5);
    g.monsters.length = 0;
    for (const p of to) step(g, p.x - g.x, p.y - g.y);
    expect(g.depth).toBe(2);
  });

  it('fights by bumping and can kill the hero', () => {
    const g = fresh();
    g.monsters = [{ x: g.x + 1, y: g.y, kind: 'g', hp: 40, alert: 8 }];
    g.hp = 3;
    g.rand = () => 0.9;
    for (let i = 0; i < 6 && !g.dead; i++) step(g, 1, 0);
    expect(g.dead).toBe(true);
    expect(step(g, 1, 0)).toBe(false);
  });
});

describe('autopilot', () => {
  it.each([1, 2, 3, 4, 5])('explores and descends floor after floor (seed %i)', (seed) => {
    const g = newGame(seed, seeded(seed * 31));
    const pilot = createPilot();
    let guard = 0;
    while (!g.dead && g.depth < 3 && guard++ < 4000) {
      const to = pilot.next(g);
      if (!to) break;
      step(g, to.x - g.x, to.y - g.y);
    }
    // Either it died fighting or it got below the second floor; it never stalls.
    expect(g.dead || g.depth >= 3).toBe(true);
  });
});
