// Rooftop Golf: the nine holes as text maps
/**
 * Map characters: `#` wall, `.` turf, `,` sand, `~` puddle, `< > ^ v` slope (the way it pushes),
 * `L R U D` fan (the way it blows), `a` `b` a chimney pair, `T` tee, `O` cup, space = nothing.
 * Waypoints are [column, row] tiles the autopilot aims at in order; the last is the cup.
 */
export interface MoverSpec {
  kind: 'slide' | 'blade';
  /** Centre in tiles. */
  x: number;
  y: number;
  /** slide: size in tiles, and the travel from the start to the far end. */
  w?: number;
  h?: number;
  dx?: number;
  dy?: number;
  /** blade: arm length in tiles. */
  r?: number;
  /** Milliseconds for one full cycle. */
  period: number;
}

export interface Hole {
  name: string;
  par: number;
  map: string[];
  waypoints: [number, number][];
  movers?: MoverSpec[];
}

export const HOLES: Hole[] = [
  {
    name: 'First Light',
    par: 2,
    map: [
      '##############',
      '#............#',
      '#............#',
      '#.T...##...O.#',
      '#.....##.....#',
      '#............#',
      '##############',
    ],
    waypoints: [[7, 1], [11, 3]],
  },
  {
    name: 'Gravel Pit',
    par: 3,
    map: [
      '################',
      '#..............#',
      '#.T..,,,,,,....#',
      '#....,,,,,,.O..#',
      '#....,,,,,,....#',
      '#..............#',
      '#..............#',
      '################',
    ],
    waypoints: [[4, 6], [11, 6], [12, 3]],
  },
  {
    name: 'Puddle Jumper',
    par: 3,
    map: [
      '################',
      '#......~~......#',
      '#.T....~~....O.#',
      '#......~~......#',
      '#..............#',
      '#..............#',
      '#..............#',
      '#......~~......#',
      '################',
    ],
    waypoints: [[5, 5], [10, 5], [13, 2]],
  },
  {
    name: 'Vent Runner',
    par: 3,
    map: [
      '################',
      '#......#.......#',
      '#..............#',
      '#.T............#',
      '#..............#',
      '#......#.....O.#',
      '################',
    ],
    waypoints: [[11, 4], [13, 5]],
    movers: [{ kind: 'slide', x: 7.5, y: 3, w: 0.6, h: 2, dx: 0, dy: 1, period: 2600 }],
  },
  {
    name: 'Downhill',
    par: 3,
    map: [
      '################',
      '#.....vvvv.....#',
      '#.....vvvv.....#',
      '#.T...vvvv...O.#',
      '#.....vvvv.....#',
      '#.....vvvv.....#',
      '#.....~~~~.....#',
      '################',
    ],
    waypoints: [[13, 3]],
  },
  {
    name: 'Chimney Pot',
    par: 3,
    map: [
      '################',
      '#......#.......#',
      '#.T....#.......#',
      '#...a..#..b..O.#',
      '#......#.......#',
      '#......#.......#',
      '################',
    ],
    waypoints: [[4, 3], [13, 3]],
  },
  {
    name: 'Wind Tunnel',
    par: 3,
    map: [
      '################',
      '#...LLLLLL.....#',
      '#...LLLLLL.....#',
      '#.T.LLLLLL...O.#',
      '#...LLLLLL.....#',
      '#...LLLLLL.....#',
      '################',
    ],
    waypoints: [[13, 3]],
  },
  {
    name: 'Windmill',
    par: 3,
    map: [
      '################',
      '#........#.....#',
      '#........#.....#',
      '#..............#',
      '#.T..........O.#',
      '#..............#',
      '#........#.....#',
      '#........#.....#',
      '################',
    ],
    waypoints: [[7, 4], [13, 4]],
    movers: [{ kind: 'blade', x: 9.5, y: 4.5, r: 1.35, period: 4800 }],
  },
  {
    name: 'Skyline',
    par: 5,
    map: [
      '################',
      '#............T.#',
      '#..............#',
      '#############..#',
      '#..............#',
      '#..,,,...~~....#',
      '#..#############',
      '#..>>>>.....vv.#',
      '#..>>>>......O.#',
      '################',
    ],
    waypoints: [[14, 4], [2, 4], [2, 7], [13, 8]],
  },
];

export const PARS: number[] = HOLES.map((h) => h.par);
