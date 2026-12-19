// Moth table geometry and tuning: a portrait table, y down, origin top left
export const W = 360;
export const H = 760;
export const BALL_R = 8;

/** The plunger lane: its divider wall, the ball's rest point and the floor under it. */
export const DIVIDER_X = 328;
export const LANE_X = 345;
export const LANE_REST_Y = 698;
export const LANE_TOP_Y = 150;

/** The curved top: a half circle of this radius whose centre sits at (cx, cy). */
export const ARCH = { cx: 180, cy: 190, r: 180 };

export interface Spot {
  x: number;
  y: number;
}

export const BUMPERS: readonly Spot[] = [
  { x: 112, y: 262 },
  { x: 216, y: 262 },
  { x: 164, y: 338 },
];
export const BUMPER_CORE = 17;
export const BUMPER_RING = 25;

/** Posts that part the three top lanes, and the lanes' centres. */
export const LANE_POSTS: readonly Spot[] = [
  { x: 123, y: 64 },
  { x: 177, y: 64 },
  { x: 231, y: 64 },
];
export const LANES: readonly Spot[] = [
  { x: 96, y: 72 },
  { x: 150, y: 72 },
  { x: 204, y: 72 },
];

export const SPINNER: Spot & { w: number } = { x: 58, y: 206, w: 40 };
export const LOCK: Spot & { r: number } = { x: 262, y: 168, r: 14 };

/** Drop targets stand on the left wall, one under another. */
export const TARGETS = [0, 1, 2, 3].map((i) => ({ x: 7, y: 276 + i * 30, w: 14, h: 26 }));

/** Two free posts that make the middle of the table busy. */
export const POSTS: readonly Spot[] = [
  { x: 74, y: 420 },
  { x: 254, y: 420 },
];

export interface Sling {
  pts: [number, number][];
  /** Unit direction the ball is thrown along. */
  kick: [number, number];
}
const mirror = (x: number): number => DIVIDER_X - x;
export const SLINGS: readonly Sling[] = [
  {
    pts: [
      [34, 470],
      [34, 548],
      [80, 566],
    ],
    kick: [0.9, -0.43],
  },
  {
    pts: [
      [mirror(34), 470],
      [mirror(34), 548],
      [mirror(80), 566],
    ],
    kick: [-0.9, -0.43],
  },
];

/** Inlane guides: from the side wall down to each flipper's pivot. */
export const GUIDES: readonly [number, number, number, number][] = [
  [0, 598, 84, 650],
  [DIVIDER_X, 598, DIVIDER_X - 84, 650],
];

export interface FlipperSpec {
  side: 'left' | 'right';
  px: number;
  py: number;
  /** Resting angle and raised angle, radians (y down: a positive angle points the tip down). */
  rest: number;
  up: number;
}
export const FLIPPER_LEN = 68;
const REST = 0.46;
const SWEEP = 0.98;
export const FLIPPERS: readonly FlipperSpec[] = [
  { side: 'left', px: 90, py: 655, rest: REST, up: REST - SWEEP },
  { side: 'right', px: DIVIDER_X - 90, py: 655, rest: Math.PI - REST, up: Math.PI - REST + SWEEP },
];

/** Physics tuning, in Matter units (velocities are pixels per 60 Hz frame). */
export const TUNE = {
  gravity: 0.0007,
  maxSpeed: 21,
  bumperKick: 10.5,
  slingKick: 11.5,
  flipSpeed: 0.34,
  plungeMin: 11,
  plungeMax: 25,
  ballRestitution: 0.38,
  stepMs: 1000 / 120,
};
