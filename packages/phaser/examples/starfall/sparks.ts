// Starfall's CPU side: shader formula, live window, hit and graze tests
import type { Anim } from './members.ts';
import type { Spark } from './storm.ts';

/** A spark's collision radius (the visible core), world units, times its size. */
export const SPARK_R = 4.5;

/** Position of spark `s` at layer time `t` ms: base + amplitude * ((t - creationTime) / duration). */
export function posAt(s: Spark, t: number, out: { x: number; y: number }): void {
  const k = (t - s.c) / s.dur;
  out.x = s.x + s.ax * k;
  out.y = s.y + s.ay * k;
}

/**
 * One animated value as SpriteGPULayer.vert's animate() computes it for a non-looping, non-yoyo
 * animation (4.2.1), in float32 like the GPU. GLSL: rawTime = (t - creation) / duration - delay;
 * time = mod(rawTime, 1) = rawTime - floor(rawTime); repeats = floor(amplitude) (loop false);
 * Linear returns base + amplitude * rawTime; Stepped returns
 * base + amplitude * floor(time + 0.5) + repeats * amplitude.
 */
export function shaderAnimate(a: Anim, creation: number, t: number): number {
  const f = Math.fround;
  const raw = f(f(f(t - creation) / a.duration) - f(a.delay / a.duration));
  if (a.ease === 'Linear') return f(a.base + f(a.amplitude * raw));
  const time = f(raw - Math.floor(raw));
  const repeats = Math.floor(a.amplitude);
  return f(f(a.base + f(a.amplitude * Math.floor(time + 0.5))) + f(repeats * a.amplitude));
}

/** Drawn when the member's alpha is above zero. */
export function visibleAt(s: Spark, t: number): boolean {
  return t >= s.c;
}

/**
 * The sparks alive now (spawned, not yet out of the box), kept as a set of indices into the
 * spawn-sorted list. `update(t)` admits what has spawned since the last call and drops what has
 * expired, so a frame costs the live count plus the newly spawned, never the storm's size.
 */
export class LiveWindow {
  /** Indices of the live sparks in `live[0..n)`, in no particular order. */
  readonly live: Int32Array;
  n = 0;
  private hi = 0;
  private readonly sparks: readonly Spark[];

  constructor(sparks: readonly Spark[], capacity: number) {
    this.sparks = sparks;
    this.live = new Int32Array(capacity);
  }

  /** Back to the start of the storm (a retry). */
  reset(): void {
    this.n = 0;
    this.hi = 0;
  }

  /** Moves the window to layer time `t` ms (never earlier than the last call: reset() first). */
  update(t: number): void {
    const { sparks, live } = this;
    for (let i = 0; i < this.n; ) {
      const s = sparks[live[i]!]!;
      if (t >= s.c + s.dur) live[i] = live[--this.n]!;
      else i++;
    }
    while (this.hi < sparks.length && sparks[this.hi]!.c <= t) {
      const s = sparks[this.hi]!;
      if (t < s.c + s.dur && this.n < live.length) live[this.n++] = this.hi;
      this.hi++;
    }
  }
}

const P = { x: 0, y: 0 };

/** How many live sparks overlap a comet of radius `r` at (x, y) at time `t`. */
export function hits(sparks: readonly Spark[], win: LiveWindow, t: number, x: number, y: number, r: number): number {
  let n = 0;
  for (let i = 0; i < win.n; i++) {
    const s = sparks[win.live[i]!]!;
    posAt(s, t, P);
    const rr = r + SPARK_R * s.size;
    const dx = P.x - x;
    const dy = P.y - y;
    if (dx * dx + dy * dy < rr * rr) n++;
  }
  return n;
}

/**
 * Sparks that came within `r` of the comet's centre without touching it (`rHit` is the touch
 * radius), counted once per spark: `seen[i]` marks them. `at` receives the last one's position.
 */
export function grazes(
  sparks: readonly Spark[],
  win: LiveWindow,
  t: number,
  x: number,
  y: number,
  r: number,
  rHit: number,
  seen: Uint8Array,
  at: { x: number; y: number },
): number {
  let n = 0;
  for (let i = 0; i < win.n; i++) {
    const idx = win.live[i]!;
    if (seen[idx]) continue;
    const s = sparks[idx]!;
    posAt(s, t, P);
    const dx = P.x - x;
    const dy = P.y - y;
    const d2 = dx * dx + dy * dy;
    const touch = rHit + SPARK_R * s.size;
    if (d2 < touch * touch) continue;
    if (d2 < (r + SPARK_R * s.size) ** 2) {
      seen[idx] = 1;
      at.x = P.x;
      at.y = P.y;
      n++;
    }
  }
  return n;
}

/** Writes into `out` the live sparks within `range` of (x, y) at `t`; returns how many. */
export function near(sparks: readonly Spark[], win: LiveWindow, t: number, x: number, y: number, range: number, out: Int32Array): number {
  let n = 0;
  for (let i = 0; i < win.n && n < out.length; i++) {
    const idx = win.live[i]!;
    posAt(sparks[idx]!, t, P);
    if (Math.abs(P.x - x) < range && Math.abs(P.y - y) < range) out[n++] = idx;
  }
  return n;
}
