// Shared types and constants for Neon Arena
import type { Flow } from '../../shared/game/flow.ts';
import type { Stage } from '../../shared/stage.ts';
import type { Stick } from '../../shared/game/stick.ts';

/** The arena is a square this many world units on a side. */
export const SIZE = 1000;
/** Speed of the player's bolts, world units per second. */
export const BOLT_SPEED = 720;
/** Eight portals around the edge: corners and edge midpoints, inset from the wall. */
export const PORTALS: readonly { x: number; y: number }[] = [
  { x: 80, y: 80 },
  { x: 500, y: 56 },
  { x: 920, y: 80 },
  { x: 944, y: 500 },
  { x: 920, y: 920 },
  { x: 500, y: 944 },
  { x: 80, y: 920 },
  { x: 56, y: 500 },
];

export const COLOR = {
  cyan: 0x2de2ff,
  pink: 0xff2d9a,
  amber: 0xffb02e,
  orange: 0xff5a36,
  violet: 0xa66bff,
  green: 0x7dff6b,
  blue: 0x4aa8ff,
  ink: 0x05060f,
};

/** What a player can ask for this tick, human or autopilot. */
export interface Intent {
  /** Move direction, length 0..1. */
  mx: number;
  my: number;
  /** Aim angle in radians. */
  aim: number;
  fire: boolean;
}

export interface GameCtx {
  flow: Flow;
  stage: Stage;
  /** Set by the HUD scene on touch-capable setups; the world reads them. */
  sticks?: { move: Stick; aim: Stick };
}

/** A thing the autopilot steers around or shoots at. */
export interface Mover {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  /** True for an enemy body (a target), false for an enemy bolt. */
  foe: boolean;
}

/** What the autopilot may see: preallocated lists, `n` and `np` say how many are live. */
export interface View {
  px: number;
  py: number;
  pvx: number;
  pvy: number;
  things: Mover[];
  n: number;
  pickups: { x: number; y: number }[];
  np: number;
}

/** The numbers the HUD shows, re-sent every frame from one reused object. */
export interface HudState {
  score: number;
  mult: number;
  streak: number;
  wave: number;
  lives: number;
  shield: number;
  spread: number;
}

export interface RunResult {
  score: number;
  best: number | null;
  isNew: boolean;
}
