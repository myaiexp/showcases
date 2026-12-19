// After Hours model: A* is shortest, walls block sight, the polygon is the cone's truth, levels are sound
import { describe, expect, it } from 'vitest';
import { think, NONE } from '../packages/phaser/examples/after-hours/autopilot.ts';
import { DIRS, astar, distancesTo, gridOf, isSolid, type Cell, type Grid } from '../packages/phaser/examples/after-hours/grid.ts';
import {
  DEFS,
  LEVELS,
  LIVES,
  MOST_LAMPS,
  MOST_WATCHERS,
  clearScore,
  laserHits,
  watchersAt,
  type Level,
} from '../packages/phaser/examples/after-hours/levels.ts';
import { cameraPose, compilePatrol, laserCells, laserOn } from '../packages/phaser/examples/after-hours/patrol.ts';
import {
  angleDiff,
  inCone,
  lineOfSight,
  sees,
  visibilityPolygon,
  wallSegments,
  type Pt,
  type Watcher,
} from '../packages/phaser/examples/after-hours/vision.ts';

const STEP = 170;

/** Plays a level with the autopilot on a 25 ms clock, as the world does, and reports how it ended. */
function simulate(level: Level, reckless: boolean, limit = 150000): { result: 'clear' | 'caught' | 'timeout'; t: number } {
  const taken = level.artworks.map(() => false);
  let cell = { ...level.start };
  let from = { ...cell };
  let stepT = -1;
  const memo = { nextAt: 0 };
  for (let t = 0; t < limit; t += 25) {
    let px = cell.x + 0.5;
    let py = cell.y + 0.5;
    if (stepT >= 0) {
      const k = Math.min(1, (t - stepT) / STEP);
      px = from.x + 0.5 + (cell.x - from.x) * k;
      py = from.y + 0.5 + (cell.y - from.y) * k;
      if (k >= 1) {
        stepT = -1;
        const i = level.artworks.findIndex((a) => a.x === cell.x && a.y === cell.y);
        if (i >= 0) taken[i] = true;
        if (cell.x === level.exit.x && cell.y === level.exit.y && taken.every(Boolean)) return { result: 'clear', t };
      }
    }
    const p = { x: px, y: py };
    if (watchersAt(level, t).some((w) => sees(w, p, level.walls)) || laserHits(level, Math.floor(px), Math.floor(py), t)) {
      return { result: 'caught', t };
    }
    if (stepT < 0) {
      const intent = think({ level, t, cell, taken, stepMs: STEP, reckless, memo });
      if (intent !== NONE && intent.step !== null) {
        const d = DIRS[intent.step]!;
        if (!isSolid(level.grid, cell.x + d.x, cell.y + d.y)) {
          from = cell;
          cell = { x: cell.x + d.x, y: cell.y + d.y };
          stepT = t;
        }
      }
    }
  }
  return { result: 'timeout', t: limit };
}

describe('A*', () => {
  const open = gridOf(['.....', '.....', '.....']);
  it('finds the shortest path on an open grid', () => {
    const p = astar(open, { x: 0, y: 0 }, { x: 4, y: 2 })!;
    expect(p).toHaveLength(7);
    expect(p[0]).toEqual({ x: 0, y: 0 });
    expect(p.at(-1)).toEqual({ x: 4, y: 2 });
    for (let i = 1; i < p.length; i++) expect(Math.abs(p[i]!.x - p[i - 1]!.x) + Math.abs(p[i]!.y - p[i - 1]!.y)).toBe(1);
  });

  it('goes round walls by the shortest way, and says so when there is none', () => {
    const g = gridOf(['.....', '.###.', '.....']);
    expect(astar(g, { x: 2, y: 0 }, { x: 2, y: 2 })).toHaveLength(7);
    const shut = gridOf(['..#..', '..#..', '..#..']);
    expect(astar(shut, { x: 0, y: 0 }, { x: 4, y: 0 })).toBeNull();
    expect(astar(g, { x: 0, y: 0 }, { x: 0, y: 0 })).toEqual([{ x: 0, y: 0 }]);
  });

  it('detours around costly tiles when a detour is cheaper, and never crosses forbidden ones', () => {
    const cost = (x: number, y: number): number => (x === 2 && y === 1 ? 10 : 0);
    const p = astar(open, { x: 0, y: 1 }, { x: 4, y: 1 }, cost)!;
    expect(p.some((c) => c.x === 2 && c.y === 1)).toBe(false);
    const wall = (x: number): number => (x === 2 ? Infinity : 0);
    expect(astar(open, { x: 0, y: 1 }, { x: 4, y: 1 }, wall)).toBeNull();
  });

  it('measures distances to the nearest goal', () => {
    const d = distancesTo(open, [{ x: 0, y: 0 }, { x: 4, y: 2 }]);
    expect(d[0]).toBe(0);
    expect(d[2 * 5 + 2]).toBe(2);
  });
});

describe('sight', () => {
  const east: Watcher = { x: 0.5, y: 0.5, facing: 0, fov: (60 * Math.PI) / 180, range: 5 };

  it('sees inside the cone and not outside it', () => {
    expect(inCone(east, { x: 3.5, y: 0.5 })).toBe(true);
    expect(inCone(east, { x: 3.5, y: 1.5 })).toBe(true);
    expect(inCone(east, { x: 3.5, y: 3.5 })).toBe(false);
    expect(inCone(east, { x: 7.5, y: 0.5 })).toBe(false);
  });

  it('does not see a point behind the guard', () => {
    expect(inCone(east, { x: -2.5, y: 0.5 })).toBe(false);
    expect(angleDiff(0, Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2);
  });

  it('is blocked by a wall in between', () => {
    const g = gridOf(['.....', '..#..', '.....']);
    const walls = wallSegments(g);
    expect(lineOfSight({ x: 0.5, y: 1.5 }, { x: 4.5, y: 1.5 }, walls)).toBe(false);
    expect(lineOfSight({ x: 0.5, y: 0.5 }, { x: 4.5, y: 0.5 }, walls)).toBe(true);
    expect(sees({ ...east, y: 1.5 }, { x: 4.5, y: 1.5 }, walls)).toBe(false);
  });

  it('merges collinear wall faces into one segment', () => {
    const walls = wallSegments(gridOf(['###', '...', '###']));
    expect(walls).toHaveLength(2);
  });

  it('the visible polygon is the true visible area', () => {
    const level = LEVELS[1]!;
    const w: Watcher = { x: 6.5, y: 5.5, facing: 0.4, fov: 1.2, range: 6 };
    const poly = visibilityPolygon(w, level.walls, w.range, { facing: w.facing, fov: w.fov });
    expect(poly[0]).toEqual({ x: w.x, y: w.y });
    for (const p of poly) expect(Math.hypot(p.x - w.x, p.y - w.y)).toBeLessThanOrEqual(w.range + 1e-6);
    const inside = (p: Pt): boolean => {
      let c = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i]!;
        const b = poly[j]!;
        if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
      }
      return c;
    };
    let agree = 0;
    let total = 0;
    for (let x = 0; x < level.grid.w; x += 0.25) {
      for (let y = 0; y < level.grid.h; y += 0.25) {
        const p = { x, y };
        const d = Math.hypot(x - w.x, y - w.y);
        const off = Math.abs(angleDiff(w.facing, Math.atan2(y - w.y, x - w.x)));
        if (Math.abs(d - w.range) < 0.4 || Math.abs(off - w.fov / 2) < 0.08 || d < 0.2) continue;
        total++;
        if (sees(w, p, level.walls) === inside(p)) agree++;
      }
    }
    expect(agree / total).toBeGreaterThan(0.985);
  });

  it('a full circle polygon from the middle of an open room reaches the range everywhere', () => {
    const g = gridOf(['.........', '.........', '.........', '.........', '.........']);
    const poly = visibilityPolygon({ x: 4.5, y: 2.5 }, wallSegments(g), 1.5);
    expect(poly.length).toBeGreaterThan(30);
    expect(Math.min(...poly.map((p) => Math.hypot(p.x - 4.5, p.y - 2.5)))).toBeCloseTo(1.5);
  });
});

describe('patrols', () => {
  const def = { route: [[1, 1], [5, 1]] as const, loop: false, speed: 2, pause: 1000 };
  const patrol = compilePatrol(def);

  it('walks out, rests and turns at the end, walks back', () => {
    expect(patrol.period).toBeCloseTo(2 * (2000 + 1000));
    expect(patrol.at(0)).toMatchObject({ x: 1.5, y: 1.5, facing: 0 });
    expect(patrol.at(1000).x).toBeCloseTo(3.5);
    const rest = patrol.at(2400);
    expect(rest.x).toBeCloseTo(5.5);
    expect(Math.abs(Math.cos(rest.facing))).toBeLessThan(1);
    expect(Math.abs(angleDiff(Math.PI, patrol.at(3000).facing))).toBeLessThan(1e-6);
    expect(patrol.at(4000).x).toBeCloseTo(3.5);
  });

  it('repeats every period', () => {
    expect(patrol.at(1234).x).toBeCloseTo(patrol.at(1234 + patrol.period).x);
  });

  it('a camera swivels inside its sweep and a laser blinks', () => {
    const cam = { at: [3, 3] as const, mid: 90, sweep: 30, period: 4000 };
    for (let t = 0; t < 4000; t += 100) {
      const deg = (cameraPose(cam, t).facing * 180) / Math.PI;
      expect(deg).toBeGreaterThanOrEqual(59.9);
      expect(deg).toBeLessThanOrEqual(120.1);
    }
    const laser = { from: [2, 2] as const, to: [4, 2] as const, on: 500, off: 1500 };
    expect(laserOn(laser, 100)).toBe(true);
    expect(laserOn(laser, 1000)).toBe(false);
    expect(laserCells(laser)).toEqual([[2, 2], [3, 2], [4, 2]]);
  });
});

describe('levels', () => {
  const reach = (g: Grid, from: Cell): Set<number> => {
    const d = distancesTo(g, [from]);
    return new Set([...d].flatMap((v, i) => (v >= 0 ? [i] : [])));
  };

  it('has six levels that grow', () => {
    expect(LEVELS).toHaveLength(6);
    const threats = LEVELS.map((l) => l.guards.length + l.cameras.length + l.lasers.length);
    for (let i = 1; i < threats.length; i++) expect(threats[i]!).toBeGreaterThanOrEqual(threats[i - 1]!);
    expect(LIVES).toBeGreaterThan(0);
  });

  it.each(LEVELS.map((l, i) => [i, l] as const))('level %i: shape, reachability and safe start', (_i, l) => {
    const rows = DEFS[_i]!.map;
    expect(new Set(rows.map((r) => r.length)).size).toBe(1);
    expect(rows).toHaveLength(11);
    expect(rows.join('').split('S')).toHaveLength(2);
    expect(rows.join('').split('X')).toHaveLength(2);
    expect(l.artworks).toHaveLength(3);
    const ok = reach(l.grid, l.start);
    for (const c of [l.exit, ...l.artworks]) expect(ok.has(c.y * l.grid.w + c.x)).toBe(true);
    for (const g of l.guards) {
      for (const [x, y] of g.spec.route) expect(isSolid(l.grid, x, y)).toBe(false);
      // Every leg runs over open floor.
      for (let i = 1; i < g.spec.route.length; i++) {
        const [ax, ay] = g.spec.route[i - 1]!;
        const [bx, by] = g.spec.route[i]!;
        for (let k = 0; k <= 10; k++) expect(isSolid(l.grid, Math.floor(ax + ((bx - ax) * k) / 10), Math.floor(ay + ((by - ay) * k) / 10))).toBe(false);
      }
    }
    for (const c of l.cameras) expect(isSolid(l.grid, c.at[0], c.at[1])).toBe(false);
    // Nobody sees the thief's start in the first half second.
    const p = { x: l.start.x + 0.5, y: l.start.y + 0.5 };
    for (let t = 0; t < 500; t += 50) expect(watchersAt(l, t).some((w) => sees(w, p, l.walls))).toBe(false);
  });

  it('keeps the lights within the renderer limit of ten', () => {
    expect(MOST_WATCHERS + MOST_LAMPS + 1).toBeLessThanOrEqual(10);
  });

  it('pays more for a faster getaway', () => {
    expect(clearScore(10000)).toBeGreaterThan(clearScore(40000));
    expect(clearScore(120000)).toBe(1000);
  });
});

describe('autopilot', () => {
  it.each(LEVELS.map((l, i) => [i, l.name] as const))('a calm pilot clears level %i (%s)', (i) => {
    expect(simulate(LEVELS[i]!, false).result).toBe('clear');
  });

  it('waits for gaps: a guarded level takes longer than the same level empty', () => {
    const l = LEVELS[5]!;
    const empty = simulate({ ...l, guards: [], cameras: [], lasers: [] }, false);
    expect(simulate(l, false).t).toBeGreaterThan(empty.t * 1.2);
  });

  it('a reckless pilot is sometimes caught', () => {
    const caught = LEVELS.filter((l) => simulate(l, true).result === 'caught').length;
    expect(caught).toBeGreaterThan(0);
    expect(caught).toBeLessThan(LEVELS.length);
  });
});
