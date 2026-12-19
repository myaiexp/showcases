// Firefly flight: deterministic paths, head-space rotation, perspective projection, compass; no Tone
import { FIREFLIES } from './data.ts';

/** World axes: x east, y up, z north. Head space: x right, y up, f forward. Bearing 0 is north. */
export interface World {
  x: number;
  y: number;
  z: number;
}
export interface Head {
  x: number;
  y: number;
  f: number;
}
export interface Screen {
  sx: number;
  sy: number;
  /** Pixels per metre at this depth. */
  scale: number;
  dist: number;
}

export const CALL_RADIUS = 1.8;
/** Points nearer than this in front of the head are not drawn. */
export const NEAR = 0.35;
export const FAR = 10;

const PULL_RISE = 0.8;
const PULL_HOLD = 1.2;
const PULL_TAU = 3;

/** 0..1: how far a call has drawn a firefly in, `dt` seconds after it (zero before the call). */
export function pullEnv(dt: number): number {
  if (dt <= 0) return 0;
  if (dt < PULL_RISE) {
    const u = dt / PULL_RISE;
    return u * u * (3 - 2 * u);
  }
  if (dt < PULL_RISE + PULL_HOLD) return 1;
  return Math.exp(-(dt - PULL_RISE - PULL_HOLD) / PULL_TAU);
}

/** The strongest pull among a firefly's call times, at time `t`. */
export function pullAt(calls: readonly number[], t: number): number {
  let p = 0;
  for (const c of calls) p = Math.max(p, pullEnv(t - c));
  return p;
}

/** Firefly `i` in the world at time `t`; `pull` (0..1) draws it toward the listener. */
export function worldAt(i: number, t: number, pull = 0): World {
  const f = FIREFLIES[i]!;
  const bearing = f.phase + f.w * t;
  const r0 = f.r0 + f.rAmp * Math.sin(f.rRate * t + f.phase * 1.7);
  const r = r0 + (CALL_RADIUS - r0) * pull;
  const y0 = f.h0 + f.hAmp * Math.sin(f.hRate * t + f.phase * 2.3);
  const y = y0 + (-0.3 - y0) * pull * 0.6;
  return { x: r * Math.sin(bearing), y, z: r * Math.cos(bearing) };
}

/**
 * A world point as the turned head sees it: the head faces `yaw` radians clockwise from north,
 * so every bearing rotates by -yaw.
 */
export function toHead(p: World, yaw: number): Head {
  const s = Math.sin(yaw);
  const c = Math.cos(yaw);
  return { x: p.x * c - p.z * s, y: p.y, f: p.x * s + p.z * c };
}

/** One focal length for the whole scene, so circles stay round. It follows the width, so a portrait phone still sees a wide cone. */
export function focalFor(w: number, _h: number): number {
  return 0.62 * w;
}

export function horizonFor(h: number): number {
  return h * 0.44;
}

/** Perspective projection; null when the point is behind the head or too close to the plane. */
export function project(p: Head, w: number, h: number): Screen | null {
  if (p.f < NEAR) return null;
  const focal = focalFor(w, h);
  const scale = focal / p.f;
  return {
    sx: w / 2 + p.x * scale,
    sy: horizonFor(h) - p.y * scale,
    scale,
    dist: Math.hypot(p.x, p.y, p.f),
  };
}

/** Brightness 0.2..1 by distance: far fireflies are dimmer. */
export function brightness(dist: number): number {
  return Math.min(1, Math.max(0.2, 2.3 / (dist + 0.8)));
}

/** Position on the compass, as -1..1 offsets (right, up the page = ahead); far ones are pulled in a little. */
export function compassAt(p: Head): { cx: number; cy: number } {
  const d = Math.hypot(p.x, p.f);
  if (d < 1e-6) return { cx: 0, cy: 0 };
  const r = Math.min(1, (d / FAR) ** 0.7);
  return { cx: (p.x / d) * r, cy: -(p.f / d) * r };
}

const smooth = (u: number): number => u * u * (3 - 2 * u);

/**
 * Where the card's head turns: radians at keyframe times, eased between them. It dwells where fireflies
 * gather (the first pair, then the last pair) and ends where it began so the loop closes.
 */
const TURNS: readonly (readonly [number, number])[] = [
  [0, 0.8],
  [1.8, 0.62],
  [3.6, 0.85],
  [3.9, 0.85],
  [5, -1.15],
  [7.1, -1.2],
  [8.5, 0.85],
  [10, 0.8],
];

export function yawAt(t: number): number {
  const last = TURNS[TURNS.length - 1]!;
  if (t <= TURNS[0]![0]) return TURNS[0]![1];
  if (t >= last[0]) return last[1];
  for (let k = 1; k < TURNS.length; k++) {
    const [t1, y1] = TURNS[k]!;
    if (t <= t1) {
      const [t0, y0] = TURNS[k - 1]!;
      return y0 + (y1 - y0) * smooth((t - t0) / (t1 - t0));
    }
  }
  return last[1];
}

/** Wraps an angle to -PI..PI. */
export function wrap(a: number): number {
  const t = (a + Math.PI) % (2 * Math.PI);
  return (t < 0 ? t + 2 * Math.PI : t) - Math.PI;
}
