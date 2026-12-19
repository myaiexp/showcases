// Harbour Crane rules without Phaser: pendulum, landing, score, wind

/** Matter's default gravity at 60 Hz (0.001 * 16.67 ms squared per step), in px/s². */
export const GRAVITY = 1000;
/** A drop whose centre lands within this many px of the container below is a clean drop. */
export const CLEAN_PX = 6;
/** The combo bonus stops growing here. */
export const COMBO_CAP = 5;

/** A point in flight: screen coordinates (y grows downwards), px and px/s. */
export interface Ballistic {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Angular frequency of a pendulum of length `len` swinging through `amp` radians (amplitude-corrected). */
export function swingOmega(len: number, amp: number, g = GRAVITY): number {
  return Math.sqrt(g / len) * (1 - (amp * amp) / 16);
}

/** Horizontal offset from the pivot at time `t` (s) of a pendulum released at rest at `amp` * cos(phase). */
export function pendulumX(t: number, len: number, amp: number, phase: number): number {
  return len * Math.sin(amp * Math.cos(swingOmega(len, amp) * t + phase));
}

/** Position (relative to the pivot) and velocity of the same pendulum at time `t`. */
export function pendulumState(t: number, len: number, amp: number, phase: number): Ballistic {
  const w = swingOmega(len, amp);
  const a = w * t + phase;
  const th = amp * Math.cos(a);
  const thDot = -amp * w * Math.sin(a);
  return {
    x: len * Math.sin(th),
    y: len * Math.cos(th),
    vx: len * Math.cos(th) * thDot,
    vy: -len * Math.sin(th) * thDot,
  };
}

/** Seconds for a released point to reach the line `groundY` (0 when it is already below it). */
export function fallTime(s: Ballistic, groundY: number, g = GRAVITY): number {
  const drop = groundY - s.y;
  if (drop <= 0) return 0;
  return (-s.vy + Math.sqrt(s.vy * s.vy + 2 * g * drop)) / g;
}

/** Where a point released now is `fallTime` seconds later: it keeps its horizontal speed. */
export function landingX(s: Ballistic, time: number): number {
  return s.x + s.vx * time;
}

/** The x a container released in state `s` reaches the line `groundY`. */
export function predictLanding(s: Ballistic, groundY: number, g = GRAVITY): number {
  return landingX(s, fallTime(s, groundY, g));
}

export interface DropScore {
  points: number;
  combo: number;
  clean: boolean;
}

/** One container stacked: 1 point, plus the running combo (capped) when the drop was clean. */
export function dropScore(offset: number, combo: number): DropScore {
  const clean = Math.abs(offset) <= CLEAN_PX;
  if (!clean) return { points: 1, combo: 0, clean };
  const next = combo + 1;
  return { points: 1 + Math.min(next, COMBO_CAP), combo: next, clean };
}

/** Wind strength 0..1: none below ten containers, then a quarter more every ten. */
export function windAt(level: number): number {
  if (level < 10) return 0;
  return Math.min(1, 0.25 * Math.floor(level / 10));
}

/** The starting swing angle (radians) of the container at stack height `level`: wider in wind. */
export function swingAmp(level: number): number {
  return 0.3 + 0.24 * windAt(level);
}

/** A deterministic 0..1 hash of (seed, n): the same drop always draws the same number. */
export function hash01(seed: number, n: number): number {
  let h = (Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(n | 0, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** The autopilot's aiming error for drop `n` (px): bell-shaped, wider as the stack grows. */
export function aimError(seed: number, n: number): number {
  const sigma = Math.min(4 + 0.9 * n, 24);
  const bell = hash01(seed, n * 2) + hash01(seed, n * 2 + 1) - 1;
  return bell * 2 * sigma;
}
