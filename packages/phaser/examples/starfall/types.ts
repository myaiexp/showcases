// Shared types and constants for Starfall
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';

export const COLOR = {
  ink: 0x070614,
  deep: 0x120a2e,
  comet: 0xaff6ff,
  ice: 0x6fe3ff,
  coral: 0xff6a5c,
  amber: 0xffc24a,
  magenta: 0xff4fb0,
  violet: 0x9b7bff,
};

/** The comet's touch radius, and the ring in which a passing spark counts as a graze, world units. */
export const COMET_R = 3.5;
export const GRAZE_R = 26;
/** Scale of the graze ring image (a 120 px circle) so its radius is GRAZE_R. */
export const RING_SCALE = GRAZE_R / 60;

/** Keys and the autopilot move the comet at most this fast, units per second. */
export const COMET_SPEED = 340;
/** The comet stays this far inside the field edges. */
export const EDGE = 12;

/** What the comet is asked to do this tick: a displacement in world units (finger delta, keys, autopilot). */
export interface Intent {
  dx: number;
  dy: number;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** Seeds the storm: one per mount, so a retry replays the same storm. */
  seed: number;
}

export interface HudState {
  score: number;
  shields: number;
  /** Storm time, ms, and its length. */
  t: number;
  total: number;
  grazes: number;
}

export interface RunResult {
  score: number;
  best: number | null;
  isNew: boolean;
  cleared: boolean;
  grazes: number;
  seconds: number;
}
