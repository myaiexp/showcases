// Gravel Rally autopilot: pure pursuit with a corner speed plan
import { seeded } from '@/random.ts';
import { speedOf, type Car, type Controls, GRIP, lockAt, WHEELBASE } from './car.ts';
import { angleDiff } from './angle.ts';
import { HALF, isTarmac, pointAt, type Near, type Track } from './track.ts';

/** What the driver knows each tick. */
export interface View {
  track: Track;
  car: Car;
  near: Near;
}

/** A driver with its own seeded slips: a drifting line and a speed it is willing to carry. */
export interface Pilot {
  rand: () => number;
  /** Slow wander of the line, px (a random walk pulled back to zero), and the pace it tries for. */
  wander: number;
  pace: number;
  /** A held mistake: extra line offset that fades. */
  slip: number;
  t: number;
}

export function newPilot(seed: number): Pilot {
  const rand = seeded(seed * 13 + 101);
  return { rand, wander: 0, pace: 0.85 + rand() * 0.06, slip: 0, t: 0 };
}

const LOOK = 24;
/** Braking the plan assumes, px/s^2, and the share of grip it trusts in a corner. */
const BRAKE = 260;
const TRUST = 0.66;
const ROAD = 520;

function cornerSpeed(track: Track, s: number, k: number): number {
  const mu = GRIP[isTarmac(track, s) ? 'tarmac' : 'gravel'].mu;
  return Math.sqrt((mu * 520 * TRUST * 0.97) / Math.max(Math.abs(k), 1e-4));
}

/** Drives: the controls to hand to `step`. Mutates the pilot's small errors. */
export function think(view: View, pilot: Pilot, dt = 1 / 60): Controls {
  const { track, car, near } = view;
  const speed = Math.max(speedOf(car), 0);
  pilot.t += dt;
  // The wander: a random walk that is pulled home. An occasional slip adds a bigger push.
  pilot.wander += (pilot.rand() - 0.5) * 90 * dt - pilot.wander * 0.9 * dt;
  if (pilot.rand() < dt * 0.05) pilot.slip = (pilot.rand() < 0.5 ? -1 : 1) * (14 + pilot.rand() * 14);
  pilot.slip -= pilot.slip * 0.7 * dt;

  // Speed plan: the fastest speed that still lets the car brake for every corner within reach.
  let plan = 1e9;
  for (let d = 0; d <= ROAD; d += 20) {
    const s = near.s + d;
    const p = pointAt(track, s);
    const v = cornerSpeed(track, s, p.k) * pilot.pace;
    plan = Math.min(plan, Math.sqrt(v * v + 2 * BRAKE * d));
  }
  plan = Math.min(plan, 470);

  // Aim: a point on the line ahead, cut a little toward the inside of the coming bend.
  const look = LOOK + speed * 0.2;
  const ahead = pointAt(track, near.s + look);
  const bend = pointAt(track, near.s + look * 2.2).k;
  const cut = Math.max(-1, Math.min(1, bend * 420)) * HALF * 0.5;
  const aim = cut + pilot.wander * 0.5 + pilot.slip;
  const tx = ahead.x + -Math.sin(ahead.a) * aim;
  const ty = ahead.y + Math.cos(ahead.a) * aim;
  const bearing = angleDiff(car.a, Math.atan2(ty - car.y, tx - car.x));
  // Pure pursuit asks for a wheel angle; turn it into the -1..1 input, leaning against a slide.
  const wanted = Math.atan2(2 * WHEELBASE * Math.sin(bearing), Math.hypot(tx - car.x, ty - car.y));
  const lock = lockAt(Math.max(car.u, 0));
  let steer = wanted / lock;
  steer += (car.v / Math.max(speed, 40)) * 1.4;
  steer = Math.max(-1, Math.min(1, steer));

  const gap = plan - car.u;
  const throttle = gap > 8 ? 1 : gap > -14 ? Math.max(0, 0.45 + gap / 40) : -Math.min(1, (-gap - 14) / 60);
  // Off the road, or stuck: just get back on it.
  return { throttle: Math.abs(near.off) > HALF + 30 ? Math.min(throttle, 0.5) : throttle, steer, hand: false };
}
