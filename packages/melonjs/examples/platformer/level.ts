// The platformer's level layout: ground segments, ledges and coin spots, in world pixels

/** The level is wider than the 480px view, so the camera has somewhere to scroll. */
export const LEVEL_W = 1600;

/** [x, y, width, height] of each static platform. Gaps in the ground are pits. */
export const PLATFORMS: [number, number, number, number][] = [
  [0, 240, 420, 30],
  [480, 240, 300, 30],
  [840, 240, 260, 30],
  [1160, 240, 440, 30],
  [180, 180, 90, 12],
  [330, 140, 80, 12],
  [600, 175, 110, 12],
  [760, 130, 90, 12],
  [960, 170, 100, 12],
  [1120, 120, 80, 12],
  [1300, 180, 120, 12],
  [1460, 140, 90, 12],
];

/** [x, y] of each coin. */
export const COINS: [number, number][] = [
  [210, 160],
  [240, 160],
  [360, 120],
  [455, 200],
  [640, 155],
  [670, 155],
  [795, 110],
  [990, 150],
  [1140, 100],
  [1340, 160],
  [1380, 160],
  [1495, 120],
  [1100, 200],
  [820, 200],
];
