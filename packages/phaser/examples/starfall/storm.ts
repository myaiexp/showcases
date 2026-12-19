// Starfall's storm: seeded spark patterns (spirals, curtains, bursts, rings)
export const FIELD = { w: 600, h: 800 };
/** The storm's length; the last sparks spawn a few seconds before it. */
export const STORM_MS = 120_000;
/** Sparks are only worth testing while inside this box (the comet never leaves the field). */
const BOX = { x0: -80, y0: -80, x1: FIELD.w + 80, y1: FIELD.h + 80 };
const MAX_LIFE_MS = 12_000;

/**
 * One spark. On the GPU it is a member: x and y are Linear animations (base x/y, amplitude ax/ay,
 * duration dur, loop false), alpha steps on at `c`, and `creationTime` is `c`.
 * Position at layer time t: x + ax * ((t - c) / dur), likewise y.
 */
export interface Spark {
  /** Spawn time, ms on the layer's clock (also the member's creationTime). */
  c: number;
  x: number;
  y: number;
  /** Amplitudes: the distance travelled over `dur`. */
  ax: number;
  ay: number;
  /** Animation duration and CPU lifetime, ms. */
  dur: number;
  /** 1 for ordinary sparks, 1.5 for the heavy ones. */
  size: number;
  /** Colour frame, 0..3. */
  frame: number;
}

/** A turret that fires during [from, to] ms: the world draws a glowing marker there. */
export interface Emitter {
  x: number;
  y: number;
  from: number;
  to: number;
  frame: number;
}

export interface Storm {
  /** Sorted by spawn time. */
  sparks: Spark[];
  emitters: Emitter[];
  /** The most sparks alive at once (a sizing bound for the CPU window). */
  peakLive: number;
}

/** A small seeded generator (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Time interval (s, t >= 0) during which x0 + v t lies within [lo, hi]; null when never. */
function slab(x0: number, v: number, lo: number, hi: number): [number, number] | null {
  if (v === 0) return x0 >= lo && x0 <= hi ? [0, Infinity] : null;
  const a = (lo - x0) / v;
  const b = (hi - x0) / v;
  const t0 = Math.max(0, Math.min(a, b));
  const t1 = Math.max(a, b);
  return t1 > t0 ? [t0, t1] : null;
}

type Pt = readonly [number, number];
const EMITTERS: readonly Pt[] = [
  [150, 70],
  [450, 70],
  [300, 36],
];
const TARGETS: readonly Pt[] = [
  [300, 640],
  [110, 700],
  [490, 700],
  [300, 420],
];

class Builder {
  readonly sparks: Spark[] = [];
  readonly emitters: Emitter[] = [];
  readonly rand: () => number;

  constructor(seed: number) {
    this.rand = rng(seed);
  }

  /** Adds a spark at (x, y) with velocity (vx, vy) units/s spawning at c ms; false if it never reaches the box. */
  emit(c: number, x: number, y: number, vx: number, vy: number, frame: number, size = 1): boolean {
    if (c < 0 || c > STORM_MS) return false;
    const sx = slab(x, vx, BOX.x0, BOX.x1);
    const sy = slab(y, vy, BOX.y0, BOX.y1);
    if (!sx || !sy) return false;
    const end = Math.min(sx[1], sy[1]);
    if (Math.max(sx[0], sy[0]) >= end) return false;
    const dur = Math.min(end * 1000, MAX_LIFE_MS);
    this.sparks.push({ c, x, y, ax: (vx * dur) / 1000, ay: (vy * dur) / 1000, dur, size, frame });
    return true;
  }

  telegraph(e: Pt, from: number, to: number, frame: number): void {
    this.emitters.push({ x: e[0], y: e[1], from: from - 400, to: to + 200, frame });
  }

  /** A spiral of `arms` arms from a turret, turning at w rad/s. */
  spiral(t0: number, t1: number, e: Pt, arms: number, dt: number, w: number, speed: number, frame: number): void {
    const a0 = this.rand() * Math.PI * 2;
    this.telegraph(e, t0, t1, frame);
    for (let t = t0; t < t1; t += dt * 1000) {
      const base = a0 + (w * (t - t0)) / 1000;
      for (let k = 0; k < arms; k++) {
        const a = base + (k * Math.PI * 2) / arms;
        if (Math.sin(a) < -0.35) continue;
        const sp = speed * (1 + 0.14 * (k % 2));
        this.emit(t, e[0] + Math.cos(a) * 14, e[1] + Math.sin(a) * 14, Math.cos(a) * sp, Math.sin(a) * sp, frame);
      }
    }
  }

  /** Rows of sparks falling (or sweeping sideways) with a moving gap the comet can slip through. */
  curtain(t0: number, rows: number, rowDt: number, spacing: number, speed: number, gapW: number, side: boolean, frame: number): void {
    const phase = this.rand() * 6.28;
    const amp = 120 + this.rand() * 110;
    // The gap's sideways speed (amp * omega) stays under ~180 units/s however fast the rows fall.
    const omega = (110 + this.rand() * 70) / amp;
    const dir = this.rand() < 0.5 ? 1 : -1;
    const span = side ? FIELD.h : FIELD.w;
    const mid = span / 2;
    for (let r = 0; r < rows; r++) {
      const t = t0 + r * rowDt * 1000;
      const gap = mid + Math.sin(phase + omega * r * rowDt) * amp;
      for (let p = -30 + (r % 2) * (spacing / 2); p < span + 30; p += spacing) {
        if (Math.abs(p - gap) < gapW / 2) continue;
        if (side) this.emit(t, dir > 0 ? -320 : FIELD.w + 320, p, dir * speed, 0, frame);
        else this.emit(t, p, -300, 0, speed, frame);
      }
    }
  }

  /**
   * Aimed bursts: fans from a turret at a FIXED target point (a static buffer cannot aim at where
   * the comet will be), with spread so a fan covers the target's neighbourhood.
   */
  burst(t0: number, e: Pt, target: Pt, n: number, spread: number, waves: number, waveDt: number, speed: number, frame: number): void {
    this.telegraph(e, t0, t0 + waves * waveDt * 1000, frame);
    const aim = Math.atan2(target[1] - e[1], target[0] - e[0]);
    for (let w = 0; w < waves; w++) {
      const t = t0 + w * waveDt * 1000;
      const off = (w % 2) * (spread / n);
      for (let i = 0; i < n; i++) {
        const a = aim + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * spread) + off;
        const sp = speed * (1 + 0.04 * (w % 3));
        this.emit(t, e[0], e[1], Math.cos(a) * sp, Math.sin(a) * sp, frame);
      }
    }
  }

  /** Rings spawned far out and aimed at the centre, each with a gap that turns from ring to ring. */
  rings(t0: number, count: number, dt: number, n: number, speed: number, gapW: number, frame: number): void {
    const cx = FIELD.w / 2;
    const cy = FIELD.h * 0.55;
    const R = 780;
    let gap = this.rand() * 6.28;
    for (let k = 0; k < count; k++) {
      const t = t0 + k * dt * 1000;
      gap += 0.9 + this.rand() * 0.8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        let da = (((a - gap) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        da = Math.min(da, Math.PI * 2 - da);
        if (da < gapW / 2) continue;
        const heavy = i % 9 === 0;
        this.emit(t, cx + Math.cos(a) * R, cy + Math.sin(a) * R, -Math.cos(a) * speed, -Math.sin(a) * speed, frame, heavy ? 1.5 : 1);
      }
    }
  }
}

/** Intensity 0..1 over the storm. */
const ramp = (t: number): number => Math.min(1, t / (STORM_MS * 0.9));

export function buildStorm(seed: number): Storm {
  const b = new Builder(seed);
  const r = b.rand;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

  // Lane A: spirals and aimed bursts, from the first seconds.
  for (let t = 300; t < 114_000; ) {
    const d = ramp(t);
    const frame = Math.floor(r() * 4);
    let len: number;
    if (r() < 0.62) {
      len = 6500 + r() * 2500;
      const arms = 2 + Math.floor(d * 4.5);
      const dt = 0.075 - d * 0.035;
      const w = (0.45 + r() * 0.6) * (r() < 0.5 ? 1 : -1);
      b.spiral(t, t + len, pick(EMITTERS), arms, dt, w, 150 + 80 * d, frame);
      if (d > 0.3) b.spiral(t + 500, t + len, pick(EMITTERS), Math.max(2, arms - 1), dt * 1.1, -w * 0.8, 140 + 70 * d, (frame + 2) % 4);
    } else {
      const waves = 6 + Math.floor(d * 8);
      const waveDt = 0.62 - d * 0.3;
      len = waves * waveDt * 1000;
      b.burst(t, pick(EMITTERS), pick(TARGETS), 7 + Math.floor(d * 8), 0.4 + d * 0.2, waves, waveDt, 170 + 70 * d, frame);
    }
    t += len + 2200 - d * 1800;
  }

  // Lane B: curtains falling from the top and sweeping in from the sides, from 20 s.
  for (let t = 20_000; t < 112_000; ) {
    const d = ramp(t);
    const rows = 14 + Math.floor(d * 18);
    const rowDt = 0.36 - d * 0.14;
    const speed = 200 + 80 * d;
    const spacing = 40 - d * 8;
    b.curtain(t, rows, rowDt, spacing, speed, 180 - d * 60, r() < 0.3, Math.floor(r() * 4));
    t += rows * rowDt * 1000 + 3000 - d * 2400;
  }

  // Lane C: closing rings, from 48 s.
  for (let t = 48_000; t < 116_000; ) {
    const d = ramp(t);
    const count = 4 + Math.floor(d * 6);
    b.rings(t, count, 1.5 - d * 0.5, 90 + Math.floor(d * 24), 230 + 50 * d, 0.82 - d * 0.15, Math.floor(r() * 4));
    t += count * (1.5 - d * 0.5) * 1000 + 6500 - d * 3000;
  }

  // Drizzle: a thin steady rain from the top, thicker as the storm goes on.
  for (let t = 300; t < 117_000; t += 1000 / (10 + 40 * ramp(t))) {
    b.emit(t, r() * FIELD.w, -300, (r() - 0.5) * 30, 130 + r() * 90, Math.floor(r() * 4));
  }

  // Crescendo: every turret spirals together, then one last wall of rings.
  for (const e of EMITTERS) b.spiral(100_000, 117_000, e, 4, 0.06, (e[0] < 300 ? 1 : -1) * 0.9, 190, Math.floor(r() * 4));
  b.rings(112_000, 3, 1.1, 120, 300, 0.8, 0);
  b.rings(116_200, 2, 1.0, 120, 320, 0.7, 2);

  b.sparks.sort((p, q) => p.c - q.c);
  return { sparks: b.sparks, emitters: b.emitters, peakLive: peakLive(b.sparks) };
}

/** The most sparks alive at once, by a sweep over spawn and expiry times. */
export function peakLive(sparks: readonly Spark[]): number {
  const ends = sparks.map((s) => s.c + s.dur).sort((p, q) => p - q);
  let e = 0;
  let peak = 0;
  for (let i = 0; i < sparks.length; i++) {
    while (e < ends.length && ends[e]! <= sparks[i]!.c) e++;
    peak = Math.max(peak, i + 1 - e);
  }
  return peak;
}
