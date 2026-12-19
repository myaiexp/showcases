// The six gallery levels as text maps, their watchers, and the scoring
import { gridOf, type Cell, type Grid } from './grid.ts';
import { cameraPose, compilePatrol, laserCells, laserOn, type CameraDef, type LaserDef, type Patrol, type PatrolDef } from './patrol.ts';
import { wallSegments, type Seg, type Watcher } from './vision.ts';

/** # wall, . floor, S thief start, X skylight, A artwork, L exhibit lamp. */
export interface GuardSpec extends PatrolDef {
  /** Degrees, full width, and tiles. */
  fov: number;
  range: number;
}

export interface CameraSpec extends CameraDef {
  fov: number;
  range: number;
}

export interface LevelDef {
  name: string;
  map: readonly string[];
  guards: readonly GuardSpec[];
  cameras?: readonly CameraSpec[];
  lasers?: readonly LaserDef[];
}

const G = (route: GuardSpec['route'], o: Partial<GuardSpec> = {}): GuardSpec => ({
  route,
  loop: false,
  speed: 2.3,
  pause: 800,
  fov: 60,
  range: 5,
  ...o,
});

export const DEFS: readonly LevelDef[] = [
  {
    name: 'Foyer',
    map: [
      '###############',
      '#S....#.....A.#',
      '#.....#.......#',
      '#.....#.......#',
      '####.####.#####',
      '#.............#',
      '#######.#######',
      '#.............#',
      '#..#.......#..#',
      '#A.#...X...#.A#',
      '###############',
    ],
    guards: [G([[4, 5], [10, 5]], { speed: 1.8, pause: 700, range: 6.5, fov: 60 })],
  },
  {
    name: 'Sculpture Hall',
    map: [
      '###############',
      '#S............#',
      '#.###.....###.#',
      '#.#A#..#..#A#.#',
      '#.#.#.....#.#.#',
      '#.............#',
      '#.#.#.....#.#.#',
      '#.#.#..#..#.#.#',
      '#.###..A..###.#',
      '#............X#',
      '###############',
    ],
    guards: [
      G([[2, 9], [12, 9]], { speed: 1.7, pause: 700, range: 6.5, fov: 64, phase: 700 }),
      G([[2, 5], [12, 5]], { speed: 1.7, pause: 700, range: 6.5, fov: 64, phase: 5200 }),
    ],
  },
  {
    name: 'East Wing',
    map: [
      '###############',
      '#S....#.......#',
      '#.....#..A....#',
      '#.....#.......#',
      '#.....#.......#',
      '#.............#',
      '#.....#.......#',
      '#.....#.......#',
      '#.A...#...L..A#',
      '#.....#......X#',
      '###############',
    ],
    guards: [G([[1, 1], [5, 1], [5, 9], [1, 9]], { loop: true, speed: 2.4, pause: 600, range: 6, phase: 2200 })],
    cameras: [{ at: [13, 3], mid: 165, sweep: 50, period: 5200, fov: 50, range: 6.5 }],
  },
  {
    name: 'Vault Run',
    map: [
      '###############',
      '#S...#....#..A#',
      '#....#....#...#',
      '#.........#...#',
      '#....#....#...#',
      '#.A..#........#',
      '#....#....#...#',
      '#....#.L..#...#',
      '#....#....#...#',
      '#X...#....#.A.#',
      '###############',
    ],
    guards: [G([[8, 1], [8, 9]], { speed: 1.7, pause: 900, fov: 84, range: 7, phase: 2500 })],
    lasers: [
      { from: [5, 3], to: [5, 3], on: 1600, off: 1400 },
      { from: [10, 5], to: [10, 5], on: 1600, off: 1400, phase: 1500 },
    ],
  },
  {
    name: 'Long Gallery',
    map: [
      '###############',
      '##A####A####A##',
      '##.####.####.##',
      '#.............#',
      '#.............#',
      '#S............#',
      '#.............#',
      '##.####.####.##',
      '##.####.####.##',
      '##L####X####L##',
      '###############',
    ],
    guards: [
      G([[3, 4], [13, 4]], { speed: 1.8, pause: 900, fov: 44, range: 5.5 }),
      G([[13, 6], [1, 6]], { speed: 1.8, pause: 900, fov: 44, range: 5.5, phase: 3000 }),
    ],
    cameras: [{ at: [13, 6], mid: 180, sweep: 28, period: 6400, fov: 40, range: 7.5 }],
  },
  {
    name: 'The Night Show',
    map: [
      '###############',
      '#S...#.....#.A#',
      '#....#..L..#..#',
      '#....#.....#..#',
      '#.............#',
      '###.#######.###',
      '#.............#',
      '#..A.#...#....#',
      '#....#...#...A#',
      '#....#.X.#....#',
      '###############',
    ],
    guards: [
      G([[2, 4], [12, 4]], { speed: 2, pause: 1000 }),
      G([[7, 1], [7, 3], [9, 3], [9, 1]], { loop: true, speed: 2, pause: 700, phase: 1500 }),
      G([[1, 6], [13, 6]], { speed: 2.2, pause: 900, phase: 5000 }),
    ],
    cameras: [{ at: [7, 8], mid: -90, sweep: 60, period: 5600, fov: 54, range: 5 }],
    lasers: [{ from: [11, 5], to: [11, 5], on: 1200, off: 1800 }],
  },
];

export interface Level {
  name: string;
  grid: Grid;
  walls: Seg[];
  start: Cell;
  exit: Cell;
  artworks: Cell[];
  lamps: Cell[];
  guards: { spec: GuardSpec; patrol: Patrol }[];
  cameras: CameraSpec[];
  lasers: LaserDef[];
}

export function buildLevel(def: LevelDef): Level {
  const cells = (ch: string): Cell[] => {
    const out: Cell[] = [];
    def.map.forEach((row, y) => [...row].forEach((c, x) => c === ch && out.push({ x, y })));
    return out;
  };
  const grid = gridOf(def.map);
  return {
    name: def.name,
    grid,
    walls: wallSegments(grid),
    start: cells('S')[0]!,
    exit: cells('X')[0]!,
    artworks: cells('A'),
    lamps: cells('L'),
    guards: def.guards.map((spec) => ({ spec, patrol: compilePatrol(spec) })),
    cameras: [...(def.cameras ?? [])],
    lasers: [...(def.lasers ?? [])],
  };
}

export const LEVELS: readonly Level[] = DEFS.map(buildLevel);

/** The most watchers and lamps any level has: the light pool is this big, sized once. */
export const MOST_WATCHERS = LEVELS.reduce((m, l) => Math.max(m, l.guards.length + l.cameras.length), 0);
export const MOST_LAMPS = LEVELS.reduce((m, l) => Math.max(m, l.lamps.length), 0);

const RAD = Math.PI / 180;

/** Every guard and camera of `level` at time `t` (ms of the level clock), guards first. */
export function watchersAt(level: Level, t: number): Watcher[] {
  const out: Watcher[] = [];
  for (const g of level.guards) {
    const p = g.patrol.at(t);
    out.push({ x: p.x, y: p.y, facing: p.facing, fov: g.spec.fov * RAD, range: g.spec.range });
  }
  for (const c of level.cameras) {
    const p = cameraPose(c, t);
    out.push({ x: p.x, y: p.y, facing: p.facing, fov: c.fov * RAD, range: c.range });
  }
  return out;
}

/** Is the tile under a laser that is lit at `t`? */
export function laserHits(level: Level, x: number, y: number, t: number): boolean {
  return level.lasers.some((l) => laserOn(l, t) && laserCells(l).some(([lx, ly]) => lx === x && ly === y));
}

/** Points for clearing a level in `ms`: a base and a bonus that melts away over a minute. */
export function clearScore(ms: number): number {
  return 1000 + Math.round(Math.max(0, 60 - ms / 1000) * 10);
}

export const LIVES = 3;
