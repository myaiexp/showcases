// Lantern Caves rules in numbers: tile size, jump physics, oil, scoring, how caves get harder

export const TILE = 24;
export const GRAVITY = 1100;
export const RUN = 150;
export const JUMP_V = 405;
export const MAX_FALL = 700;
/** Arcade's tile separation depth: a fall step (MAX_FALL / 60 = 11.7 px) must stay under it or bodies tunnel. */
export const TILE_BIAS = 12;
export const COYOTE_MS = 100;
export const BUFFER_MS = 110;
/** Letting go of jump while rising keeps this much of the upward speed. */
export const JUMP_CUT = 0.45;

export const OIL_MAX = 100;
export const LAMP_STOCK = 55;
/** Oil a lamp pours into the lantern per second. */
export const LAMP_RATE = 42;
export const BAT_HIT = 14;
export const CRYSTAL_POINTS = 100;
export const MAX_BATS = 8;

/** What the miner asks for this tick: a direction (-1..1) and whether jump is held. */
export interface Intent {
  dir: number;
  jump: boolean;
}

export const NONE: Intent = { dir: 0, jump: false };

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** The lantern's reach in world px: the oil is the radius, slowly at first, then fast near empty. */
export function lanternRadius(oil: number): number {
  return 44 + 150 * Math.sqrt(clamp01(oil / OIL_MAX));
}

/** Oil burnt per second in cave number `cave` (0 first). */
export function drainRate(cave: number): number {
  return Math.min(3.4, 2.2 + 0.2 * cave);
}

export function batCount(cave: number): number {
  return Math.min(MAX_BATS, 4 + cave);
}

export function liftPoints(oil: number, cave: number): number {
  return 300 + 50 * cave + Math.round(oil) * 3;
}

/** Autopilot and card caves are the same few every time; a human run starts from a fresh seed. */
export function caveSeed(base: number, cave: number): number {
  return (base + cave * 7717) >>> 0;
}

export const CARD_SEEDS = [11, 4, 19, 33, 8];
