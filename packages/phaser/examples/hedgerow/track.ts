// Hedgerow's path as a distance table: where a beetle is at s px, how it slows, is pushed back and is led by a shot
import type { Pt } from './garden.ts';

export interface Track {
  /** Points evenly `step` px apart along the path (sampled from the Phaser Path). */
  pts: Pt[];
  step: number;
  length: number;
}

export function makeTrack(pts: Pt[], step: number): Track {
  return { pts, step, length: (pts.length - 1) * step };
}

/** Position at `s` px along the path (clamped), written into `out`; returns the heading in radians. */
export function pointAt(t: Track, s: number, out: Pt): number {
  const f = Math.max(0, Math.min(t.length, s)) / t.step;
  const i = Math.min(t.pts.length - 2, Math.floor(f));
  const a = t.pts[i]!;
  const b = t.pts[i + 1]!;
  const w = f - i;
  out.x = a.x + (b.x - a.x) * w;
  out.y = a.y + (b.y - a.y) * w;
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/** Pushed back by `d` px: the walked distance, never below the start. */
export const pushBack = (s: number, d: number): number => Math.max(0, s - d);

/** Distance walked after `dt` seconds at `speed` under the strongest slow `factor` (1 = none). */
export const advance = (s: number, speed: number, factor: number, dt: number): number => s + speed * factor * dt;

/**
 * Where to aim a shot of speed `v` fired from (fx, fy) at a beetle at `s` walking `vs` px/s along
 * the path: the beetle's position when the shot arrives (two refinements).
 */
export function lead(t: Track, s: number, vs: number, fx: number, fy: number, v: number, out: Pt): void {
  pointAt(t, s, out);
  for (let k = 0; k < 2; k++) {
    const time = Math.hypot(out.x - fx, out.y - fy) / v;
    pointAt(t, s + vs * time, out);
  }
}
