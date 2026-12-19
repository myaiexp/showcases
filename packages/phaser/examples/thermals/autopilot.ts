// Thermals autopilot: follows the hills' height, rides thermals, tires with distance
import { V_STALL, type Glider } from './flight.ts';
import { hash, heightAt, thermalsIn } from './terrain.ts';
import { NO_INTENT, type Intent } from './intent.ts';

/** Everything the autopilot may look at. */
export interface FlightView {
  glider: Glider;
  seed: number;
  /** Where the flight began (x). */
  startX: number;
  /** Seconds since take-off. */
  t: number;
  /** Upward air speed at the glider right now. */
  lift: number;
}

const CLEARANCE = 175;

/** A slow wandering value in -1..1 (value noise over time) that makes the pilot drift off line. */
function wander(t: number, seed: number): number {
  const u = t / 2.6;
  const i = Math.floor(u);
  const f = u - i;
  const s = f * f * (3 - 2 * f);
  const a = hash(i, seed + 900) * 2 - 1;
  const b = hash(i + 1, seed + 900) * 2 - 1;
  return a + (b - a) * s;
}

/** How tired the pilot is, 0..1, from the distance flown: reach shrinks and the line wanders more. */
export function fatigue(dist: number): number {
  return Math.min(1, dist / 9000);
}

export function think(view: FlightView): Intent {
  const { glider: s, seed } = view;
  const tired = fatigue(s.x - view.startX);
  const reach = 560 - 330 * tired;
  let ground = heightAt(s.x, seed);
  for (let d = 60; d <= reach; d += 60) ground = Math.max(ground, heightAt(s.x + d, seed));
  const here = heightAt(s.x + 30, seed);
  const target = ground - CLEARANCE + wander(view.t, seed) * (25 + 190 * tired);
  const flat = Math.abs(s.g) < 0.06;
  // Too low and close: pull up whatever the speed.
  if (s.y > here - (70 - 52 * tired)) return { hold: s.v < V_STALL * 0.9 && s.y < here - 40 };
  if (view.lift > 40) {
    const top = thermalsIn(s.x, s.x, seed)[0]?.top ?? -400;
    if (s.y > top + 40 && s.v > V_STALL * 1.2) return NO_INTENT;
  }
  if (s.v < 165) return { hold: true };
  if (s.y < target - 30) return { hold: true };
  if (s.y > target + 10) return NO_INTENT;
  return { hold: flat ? s.g < 0.02 : s.g < 0 };
}
