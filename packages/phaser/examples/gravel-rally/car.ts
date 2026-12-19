// Gravel Rally car model: bicycle model, tyre slip, three surfaces
import type { Surface } from './track.ts';

export interface Controls {
  /** -1..1: forward drive, or brake (and then reverse once stopped) when negative. */
  throttle: number;
  /** -1..1: left to right. */
  steer: number;
  /** Locks the rear tyres to start a slide. */
  hand: boolean;
}

export interface Car {
  x: number;
  y: number;
  /** Heading in radians, clockwise on screen. */
  a: number;
  /** Speed along the body (forward) and across it (to the right), px/s. */
  u: number;
  v: number;
  /** Yaw rate, rad/s. */
  r: number;
  /** The smoothed steering input, -1..1. */
  wheel: number;
  /** The slip angle of the rear tyres and whether they are sliding enough to mark the ground. */
  slip: number;
  skid: number;
}

export const NO_CONTROLS: Controls = { throttle: 0, steer: 0, hand: false };

/** Wheelbase and where the weight sits, px. */
export const WHEELBASE = 30;
const FRONT = WHEELBASE * 0.5;
const REAR = WHEELBASE * 0.5;
/** Radius of gyration squared: how much the car resists turning. */
const GYRO = 15 * 15;
const G = 520;
const DRAG = 0.001;
const POWER = 100000;
const PUSH = 330;
const REVERSE_TOP = 110;
const MAX_LOCK = 0.5;

interface Grip {
  /** Friction coefficient and the slip angle where a tyre gives most of its grip. */
  mu: number;
  peak: number;
  /** Rolling resistance, px/s^2. */
  roll: number;
}

export const GRIP: Record<Surface, Grip> = {
  tarmac: { mu: 1.25, peak: 0.1, roll: 22 },
  gravel: { mu: 0.82, peak: 0.15, roll: 55 },
  grass: { mu: 0.55, peak: 0.2, roll: 150 },
};

export function newCar(x: number, y: number, a: number): Car {
  return { x, y, a, u: 0, v: 0, r: 0, wheel: 0, slip: 0, skid: 0 };
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** The speed of the car over the ground, px/s. */
export const speedOf = (c: Car): number => Math.hypot(c.u, c.v);

/** The most steering lock the wheels get at this speed: a fast car turns less per input. */
export function lockAt(u: number): number {
  return MAX_LOCK / (1 + (u / 230) ** 2);
}

const SUB = 1 / 120;

/** Advances the car by `dt` seconds (in fixed sub-steps) and returns it. Same inputs, same result. */
export function step(c: Car, input: Controls, surface: Surface, dt: number): Car {
  let left = dt;
  while (left > 1e-9) {
    const h = Math.min(SUB, left);
    left -= h;
    sub(c, input, GRIP[surface], h);
  }
  return c;
}

function sub(c: Car, input: Controls, g: Grip, h: number): void {
  // The wheel follows the input: quick to turn in, quicker to come back.
  const target = clamp(input.steer, -1, 1);
  const rate = Math.abs(target) < Math.abs(c.wheel) || target * c.wheel < 0 ? 9 : 5.5;
  c.wheel += clamp(target - c.wheel, -rate * h, rate * h);
  const delta = c.wheel * lockAt(Math.abs(c.u));

  const dir = c.u >= 0 ? 1 : -1;
  const speed = Math.max(Math.abs(c.u), 1);
  const alphaF = Math.atan2(c.v + FRONT * c.r, speed) - delta * dir;
  const alphaR = Math.atan2(c.v - REAR * c.r, speed);
  c.slip = alphaR;

  const nf = G * 0.46;
  const nr = G * 0.54;
  const throttle = clamp(input.throttle, -1, 1);
  // Longitudinal forces per axle (px/s^2), kept inside what each tyre can hold.
  let fxF = 0;
  let fxR = 0;
  if (throttle > 0) {
    const power = Math.min(PUSH, POWER / Math.max(c.u, 30));
    fxR = Math.min(throttle * power, g.mu * nr * 0.68);
  } else if (throttle < 0) {
    if (c.u > 8) {
      fxF = -(-throttle) * g.mu * nf * 0.86 * dir;
      fxR = -(-throttle) * g.mu * nr * 0.62 * dir;
    } else {
      fxR = Math.max(throttle * PUSH * 0.6, -g.mu * nr * 0.68) * (c.u > -REVERSE_TOP ? 1 : 0);
    }
  }
  let capR = g.mu * nr;
  if (input.hand) {
    // The handbrake locks the rear: a drag, and far less side grip.
    fxR += -dir * Math.min(Math.abs(c.u) * 6, g.mu * nr * 0.3);
    capR *= 0.38;
  }
  // Tyres need some rolling to push sideways: at a standstill the wheel angle alone must not move the car.
  const fade = Math.min(1, Math.hypot(c.u, c.v) / 8);
  const lat = (alpha: number, cap: number, fx: number, peak: number): number => {
    const room = Math.sqrt(Math.max(0, cap * cap - Math.min(Math.abs(fx), cap * 0.97) ** 2));
    return -room * Math.tanh(alpha / peak) * fade;
  };
  const fyF = lat(alphaF, g.mu * nf, fxF, g.peak);
  const fyR = lat(alphaR, capR, fxR, g.peak * 1.35);

  // Drag grows with speed; rolling resistance is steady and turns into plain friction near a stop.
  const spd = Math.hypot(c.u, c.v);
  const drag = DRAG * spd + g.roll / Math.max(spd, 20);

  const cd = Math.cos(delta);
  const sd = Math.sin(delta);
  const ax = fxR + fxF * cd - fyF * sd - drag * c.u;
  const ay = fyR + fyF * cd + fxF * sd - drag * c.v;
  const yaw = (FRONT * (fyF * cd + fxF * sd) - REAR * fyR) / GYRO;

  c.u += (ax + c.v * c.r) * h;
  c.v += (ay - c.u * c.r) * h;
  c.r += yaw * h;
  // Yaw damping, and below a walking pace the car steers kinematically so it cannot spin on the spot.
  c.r -= c.r * Math.min(1, 1.6 * h);
  const crawl = 1 - Math.min(Math.abs(c.u) / 40, 1);
  if (crawl > 0) {
    c.v -= c.v * Math.min(1, 14 * crawl * h);
    c.r += ((c.u * Math.tan(delta)) / WHEELBASE - c.r) * Math.min(1, 12 * crawl * h);
  }
  c.a += c.r * h;
  const ca = Math.cos(c.a);
  const sa = Math.sin(c.a);
  c.x += (c.u * ca - c.v * sa) * h;
  c.y += (c.u * sa + c.v * ca) * h;
  // How hard the tyres are scrubbing: sideways slide, or wheelspin and lock-up.
  const scrub = Math.abs(c.v - REAR * c.r) / 70 + (throttle !== 0 && Math.abs(fxR) > g.mu * nr * 0.55 ? 0.35 : 0);
  c.skid = clamp(scrub - 0.2, 0, 1) * Math.min(1, spd / 40);
}

/**
 * Bounces the car off a wall whose inward normal is (nx, ny): the speed into the wall is lost
 * (plus a little back), the rest scrubs. Returns how hard it hit, px/s.
 */
export function bounce(c: Car, nx: number, ny: number): number {
  const ca = Math.cos(c.a);
  const sa = Math.sin(c.a);
  let vx = c.u * ca - c.v * sa;
  let vy = c.u * sa + c.v * ca;
  const vn = vx * nx + vy * ny;
  if (vn >= 0) return 0;
  vx -= 1.25 * vn * nx;
  vy -= 1.25 * vn * ny;
  vx *= 0.93;
  vy *= 0.93;
  c.u = vx * ca + vy * sa;
  c.v = -vx * sa + vy * ca;
  c.r *= 0.7;
  return -vn;
}
