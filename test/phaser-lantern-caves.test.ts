// Lantern Caves model: seeded caves, a route that respects jump reach, every crystal reachable
import { describe, expect, it } from 'vitest';
import { newMemo, think, type PilotView } from '../packages/phaser/examples/lantern-caves/autopilot.ts';
import { CRYSTALS, generate } from '../packages/phaser/examples/lantern-caves/cave.ts';
import {
  CARD_SEEDS,
  MAX_BATS,
  OIL_MAX,
  TILE,
  batCount,
  caveSeed,
  drainRate,
  lanternRadius,
  liftPoints,
} from '../packages/phaser/examples/lantern-caves/rules.ts';
import {
  AIR,
  LEDGE,
  ROCK,
  buildGraph,
  edgeKind,
  isStand,
  reachesTo,
  search,
  type Cell,
  type Grid,
} from '../packages/phaser/examples/lantern-caves/reach.ts';

const SEEDS = Array.from({ length: 24 }, (_, i) => i * 131 + 7);
const idx = (g: Grid, c: Cell): number => c.y * g.w + c.x;

/** A grid from rows of text: '#' rock, '=' ledge, anything else open. */
function parse(rows: string[]): Grid {
  const h = rows.length;
  const w = rows[0]!.length;
  const cells = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => (cells[y * w + x] = ch === '#' ? ROCK : ch === '=' ? LEDGE : AIR)));
  return { w, h, cells };
}

describe('generate', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    const a = generate(42);
    const b = generate(42);
    expect(Array.from(b.grid.cells)).toEqual(Array.from(a.grid.cells));
    expect(b.crystals).toEqual(a.crystals);
    expect(b.lamps).toEqual(a.lamps);
    expect(b.bats).toEqual(a.bats);
    expect(Array.from(generate(43).grid.cells)).not.toEqual(Array.from(a.grid.cells));
  });

  it('walls the cave in and leaves a void below the bed', () => {
    for (const seed of SEEDS) {
      const { grid: g } = generate(seed);
      for (let y = 0; y < g.h - 1; y++) {
        expect(g.cells[y * g.w]).toBe(ROCK);
        expect(g.cells[y * g.w + g.w - 1]).toBe(ROCK);
      }
      for (let x = 0; x < g.w; x++) {
        expect(g.cells[x]).toBe(ROCK);
        expect(g.cells[(g.h - 1) * g.w + x]).toBe(AIR);
      }
    }
  });

  it('puts the start on its own feet and the lift to the right of it', () => {
    for (const seed of SEEDS) {
      const c = generate(seed);
      expect(isStand(c.grid, c.start.x, c.start.y)).toBe(true);
      expect(isStand(c.grid, c.lift.x, c.lift.y)).toBe(true);
      expect(c.lift.x).toBeGreaterThan(c.start.x + 30);
    }
  });

  it('reaches the lift from the start by hops the jump allows, and every hop is a real edge', () => {
    for (const seed of SEEDS) {
      const c = generate(seed);
      expect(c.path.length).toBeGreaterThan(11);
      expect(c.path[0]).toMatchObject(c.start);
      expect(c.path[c.path.length - 1]).toMatchObject(c.lift);
      for (let i = 1; i < c.path.length; i++) {
        const a = c.path[i - 1]!;
        const b = c.path[i]!;
        expect(edgeKind(c.grid, a, b)).toBe(b.kind);
        expect(a.y - b.y).toBeLessThanOrEqual(2);
        expect(Math.abs(a.x - b.x)).toBeLessThanOrEqual(4);
      }
    }
  });

  it('places twelve distinct crystals, each reachable from the start and back again', () => {
    for (const seed of SEEDS) {
      const c = generate(seed);
      const there = search(c.graph, idx(c.grid, c.start));
      const back = reachesTo(c.graph, idx(c.grid, c.start));
      expect(c.crystals).toHaveLength(CRYSTALS);
      expect(new Set(c.crystals.map((k) => idx(c.grid, k))).size).toBe(CRYSTALS);
      for (const k of [...c.crystals, ...c.lamps]) {
        expect(isStand(c.grid, k.x, k.y)).toBe(true);
        expect(there.dist[idx(c.grid, k)]).toBeGreaterThanOrEqual(0);
        expect(back[idx(c.grid, k)]).toBe(1);
      }
    }
  });

  it('spaces three lamps along the route and puts another off it', () => {
    for (const seed of SEEDS) {
      const c = generate(seed);
      expect(c.lamps).toHaveLength(c.lampsOnRoute + 1);
      const at = c.lamps.slice(0, c.lampsOnRoute).map((l) => c.path.findIndex((p) => p.x === l.x && p.y === l.y));
      expect(at.every((k) => k > 0)).toBe(true);
      for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeGreaterThanOrEqual(3);
      const off = c.lamps[c.lampsOnRoute]!;
      expect(c.path.some((p) => p.x === off.x && p.y === off.y)).toBe(false);
    }
  });

  it('hangs bats under rock, away from the start', () => {
    for (const seed of SEEDS) {
      const c = generate(seed);
      expect(c.bats.length).toBeGreaterThan(0);
      for (const b of c.bats) {
        expect(c.grid.cells[idx(c.grid, b)]).toBe(AIR);
        expect(c.grid.cells[idx(c.grid, { x: b.x, y: b.y - 1 })]).toBe(ROCK);
        expect(Math.max(Math.abs(b.x - c.start.x), Math.abs(b.y - c.start.y))).toBeGreaterThanOrEqual(12);
      }
    }
  });
});

describe('jump reach', () => {
  it('walks to a neighbour, jumps a gap of three cells, not four', () => {
    const rows = (floor: string): string[] => ['############', '#..........#', '#..........#', '#..........#', '#..........#', floor, '############'];
    const three = parse(rows('###...####.#'));
    expect(edgeKind(three, { x: 1, y: 4 }, { x: 2, y: 4 })).toBe('walk');
    expect(edgeKind(three, { x: 2, y: 4 }, { x: 6, y: 4 })).toBe('jump');
    const four = parse(rows('###....###.#'));
    expect(edgeKind(four, { x: 2, y: 4 }, { x: 7, y: 4 })).toBeNull();
  });

  it('needs headroom for a hop across a gap', () => {
    const g = parse(['############', '############', '#..........#', '#..........#', '#..........#', '###...####.#', '############']);
    expect(edgeKind(g, { x: 2, y: 4 }, { x: 6, y: 4 })).toBeNull();
  });

  it('climbs two tiles but not three, and drops any depth', () => {
    const g = parse([
      '###########',
      '#.........#',
      '#.........#',
      '#.........#',
      '#.........#',
      '#.....##..#',
      '#....###..#',
      '#...####..#',
      '###########',
    ]);
    expect(isStand(g, 6, 4)).toBe(true);
    expect(edgeKind(g, { x: 5, y: 5 }, { x: 6, y: 4 })).toBe('jump');
    expect(edgeKind(g, { x: 6, y: 4 }, { x: 5, y: 5 })).toBe('drop');
    const tall = parse(['#######', '#.....#', '#.....#', '#..#..#', '#..#..#', '#..#..#', '#######']);
    expect(edgeKind(tall, { x: 1, y: 5 }, { x: 3, y: 2 })).toBeNull();
  });

  it('lets a jump rise through a ledge from below but never fall through it', () => {
    const g = parse(['#####', '#...#', '#...#', '#...#', '#===#', '#...#', '#####']);
    expect(isStand(g, 1, 3)).toBe(true);
    expect(edgeKind(g, { x: 1, y: 5 }, { x: 2, y: 3 })).toBe('jump');
    expect(edgeKind(g, { x: 1, y: 3 }, { x: 2, y: 5 })).toBeNull();
    const graph = buildGraph(g);
    expect(search(graph, 5 * g.w + 1).dist[3 * g.w + 2]).toBeGreaterThan(0);
    expect(search(graph, 3 * g.w + 1).dist[5 * g.w + 2]).toBe(-1);
  });
});

describe('rules', () => {
  it('shrinks the lantern with the oil, never to nothing', () => {
    expect(lanternRadius(OIL_MAX)).toBeGreaterThan(lanternRadius(60));
    expect(lanternRadius(60)).toBeGreaterThan(lanternRadius(10));
    expect(lanternRadius(0)).toBeGreaterThan(30);
    expect(lanternRadius(500)).toBe(lanternRadius(OIL_MAX));
  });

  it('burns oil faster in deeper caves, up to a limit, and pays for oil left at the lift', () => {
    expect(drainRate(3)).toBeGreaterThan(drainRate(0));
    expect(drainRate(99)).toBeLessThanOrEqual(3.4);
    expect(liftPoints(80, 0)).toBeGreaterThan(liftPoints(20, 0));
    expect(batCount(99)).toBe(MAX_BATS);
  });

  it('gives the autopilot the same caves every time, and a human run its own', () => {
    expect(CARD_SEEDS.length).toBeGreaterThan(2);
    expect(caveSeed(5, 1)).not.toBe(caveSeed(5, 0));
    expect(caveSeed(5, 1)).toBe(caveSeed(5, 1));
  });
});

describe('autopilot', () => {
  const view = (seed: number): PilotView => {
    const cave = generate(seed);
    return {
      cave,
      x: (cave.start.x + 0.5) * TILE,
      feet: (cave.start.y + 1) * TILE,
      vy: 0,
      grounded: true,
      oil: OIL_MAX,
      got: cave.crystals.map(() => false),
      stock: cave.lamps.map(() => 55),
      open: false,
      dt: 1 / 60,
      memo: newMemo(),
    };
  };

  it('is already moving on its first tick', () => {
    for (const seed of [11, 4, 19]) {
      const v = view(seed);
      expect(Math.abs(think(v).dir) + (think(v).jump ? 1 : 0)).toBeGreaterThan(0);
      expect(v.memo.route.length).toBeGreaterThan(1);
    }
  });

  it('heads for a crystal first, the lift once every crystal is taken', () => {
    const v = view(11);
    think(v);
    const end = v.memo.route[v.memo.route.length - 1]!;
    expect(v.cave.crystals.some((c) => c.x === end.x && c.y === end.y)).toBe(true);
    const done = view(11);
    done.got.fill(true);
    done.open = true;
    think(done);
    const last = done.memo.route[done.memo.route.length - 1]!;
    expect(last).toMatchObject(done.cave.lift);
  });

  it('goes for a lamp when the oil is low, and waits there while it fills', () => {
    const v = view(11);
    v.oil = 20;
    think(v);
    const end = v.memo.route[v.memo.route.length - 1]!;
    const k = v.cave.lamps.findIndex((l) => l.x === end.x && l.y === end.y);
    expect(k).toBeGreaterThanOrEqual(0);
    const at = view(11);
    const lamp = at.cave.lamps[0]!;
    at.oil = 50;
    at.x = (lamp.x + 0.5) * TILE;
    at.feet = (lamp.y + 1) * TILE;
    at.memo.target = lamp.y * at.cave.grid.w + lamp.x;
    expect(think(at)).toEqual({ dir: 0, jump: false });
  });

  it('jumps at the edge when the next hop is a jump', () => {
    const v = view(11);
    think(v);
    const jumpAt = v.memo.route.findIndex((s) => s.kind === 'jump');
    expect(jumpAt).toBeGreaterThan(0);
    const from = v.memo.route[jumpAt - 1]!;
    const to = v.memo.route[jumpAt]!;
    v.memo.i = jumpAt;
    const sgn = Math.sign(to.x - from.x);
    v.x = (from.x + 0.5) * TILE;
    expect(think(v).jump).toBe(false);
    v.x = (from.x + 0.5) * TILE + sgn * 9;
    v.feet = (from.y + 1) * TILE;
    expect(think(v)).toEqual({ dir: sgn, jump: true });
  });
});
