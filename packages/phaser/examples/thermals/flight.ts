// Thermals glide physics: a point-mass glider with dive, pull-up, stall and thermal lift

export const G = 300;
export const DRAG0 = 2;
export const DRAG2 = 0.0005;
export const DIVE = 0.85;
export const CLIMB = 0.5;
export const TURN_RATE = 5.5;
export const V_STALL = 110;
export const V_FULL = 210;
export const V_MAX = 620;
export const SINK = 6;
/** The speed gauge's span: a dive crosses most of it within a second or two. */
export const GAUGE_MIN = 80;
export const GAUGE_MAX = 520;
/** 0..1 position of a speed on the gauge. */
export const gaugeAt = (v: number): number => Math.min(1, Math.max(0, (v - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)));
export const START_SPEED = 250;

/** y grows downwards, so `g` (flight path angle) is positive when descending. */
export interface Glider {
  x: number;
  y: number;
  /** Airspeed along the path, px/s. */
  v: number;
  g: number;
  stalled: boolean;
}

export interface FlightInput {
  /** True while the player holds: nose down, gain speed. */
  hold: boolean;
  /** Upward air speed at the glider from a thermal, px/s. */
  lift: number;
}

export function launch(x: number, y: number): Glider {
  return { x, y, v: START_SPEED, g: 0.12, stalled: false };
}

/** How much pull-up authority is left at this speed (0 at the stall, 1 at full flying speed). */
export function authority(v: number): number {
  return Math.min(1, Math.max(0, (v - V_STALL) / (V_FULL - V_STALL)));
}

/** One deterministic step of `dt` seconds (callers keep dt at or under 1/30). */
export function step(s: Glider, input: FlightInput, dt: number): Glider {
  const a = authority(s.v);
  // Released: pull up toward a climb, but as the speed bleeds away the nose falls through.
  const target = input.hold ? DIVE : -CLIMB * a + 0.9 * (1 - a);
  const g = s.g + (target - s.g) * Math.min(1, TURN_RATE * dt);
  const accel = G * Math.sin(g) - DRAG0 - DRAG2 * s.v * s.v;
  const v = Math.min(V_MAX, Math.max(40, s.v + accel * dt));
  const climb = v * Math.sin(g) + SINK - input.lift;
  return {
    x: s.x + v * Math.cos(g) * dt,
    y: s.y + climb * dt,
    v,
    g,
    stalled: !input.hold && a < 0.25,
  };
}

/** Total energy per unit mass (height plus speed²/2G), for the autopilot and tests. */
export function energy(s: Glider): number {
  return -s.y + (s.v * s.v) / (2 * G);
}
