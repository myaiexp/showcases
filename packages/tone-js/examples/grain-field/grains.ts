// Grain Field logic: the scan window (and its mirror for reverse), grain size, spark rate, pitch lattice
export const SOURCE_SECONDS = 8;
/** Where a grain player's clock starts, in buffer seconds: past any loop end, so every grain wraps into the window. */
export const START_OFFSET = 400;
/** Width of the scan window, and the sliver it narrows to when frozen (seconds of the recording). */
export const WINDOW = 1.4;
export const FROZEN_WINDOW = 0.1;
export const GRAIN_MIN = 0.03;
export const GRAIN_MAX = 0.5;

export interface Win {
  start: number;
  end: number;
}

/** A window of `width` seconds centred on x (0..1 across the recording), kept inside [0, duration]. */
export function windowFor(x: number, width: number, duration: number): Win {
  const w = Math.min(width, duration);
  const centre = Math.min(1, Math.max(0, x)) * duration;
  const start = Math.min(duration - w, Math.max(0, centre - w / 2));
  return { start, end: start + w };
}

/** The same window on the reversed copy of the recording. */
export function mirror(win: Win, duration: number): Win {
  return { start: duration - win.end, end: duration - win.start };
}

/** Grain size for height y (0 top, 1 bottom): long smears at the top, fine dust at the bottom. Log scale. */
export function grainAt(y: number): number {
  const k = 1 - Math.min(1, Math.max(0, y));
  return GRAIN_MIN * Math.pow(GRAIN_MAX / GRAIN_MIN, k);
}

/** Crossfade between neighbouring grains: a fraction of the grain so short grains still tile. */
export function overlapFor(grain: number): number {
  return grain * 0.45;
}

/** GrainPlayer starts one grain every grainSize / playbackRate seconds. */
export function sparkRate(grain: number, rate: number): number {
  return rate / grain;
}

/** Pitch lattice: fifths (700 cents) and octaves (1200) stacked at most once each way. */
export const LATTICE: readonly number[] = [-1900, -1200, -700, 0, 700, 1200, 1900];
export const PITCHES: readonly number[] = [-1200, -700, 0, 700, 1200];

export function snapDetune(cents: number): number {
  return LATTICE.reduce((best, c) => (Math.abs(c - cents) < Math.abs(best - cents) ? c : best), 0);
}

/** Finger 0 plays the chosen pitch; finger 1 sits a fifth above it, or an octave when a fifth would leave the lattice. */
export function detuneFor(finger: number, pitch: number): number {
  if (finger === 0) return snapDetune(pitch);
  return LATTICE.includes(pitch + 700) ? pitch + 700 : snapDetune(pitch + 1200);
}

/** One finger's scan state, in forward-recording coordinates (what the picture always shows). */
export interface Scanner {
  down: boolean;
  /** Finger position, 0..1 across and down the field. */
  x: number;
  y: number;
  /** The window in recording seconds, the grain size, and the scan speed (playbackRate). */
  start: number;
  width: number;
  grain: number;
  rate: number;
  reversed: boolean;
  /** Seconds travelled inside the window, and the scanner's place in the recording. */
  phase: number;
  pos: number;
  /** Grain sparks owed since the last frame (the view spends them). */
  burst: number;
  spark: number;
}

export function newScanner(): Scanner {
  return { down: false, x: 0.5, y: 0.5, start: 0, width: WINDOW, grain: 0.15, rate: 1, reversed: false, phase: 0, pos: 0, burst: 0, spark: 0 };
}

export interface Settings {
  freeze: boolean;
  rate: number;
  reverse: boolean;
  duration: number;
}

/** Points the scanner at (x, y) under the given settings. */
export function aim(s: Scanner, x: number, y: number, o: Settings): void {
  s.x = x;
  s.y = y;
  const win = windowFor(x, o.freeze ? FROZEN_WINDOW : WINDOW, o.duration);
  s.start = win.start;
  s.width = win.end - win.start;
  s.grain = grainAt(y);
  s.rate = o.rate;
  s.reversed = o.reverse;
  s.phase %= s.width;
  s.pos = place(s);
}

/** The scanner's place in the recording: forward through the window, or backward when the copy is reversed. */
function place(s: Scanner): number {
  return s.reversed ? s.start + s.width - s.phase : s.start + s.phase;
}

/** The window the grain player reads: the forward window, or its mirror on the reversed copy. */
export function audioWindow(s: Scanner, duration: number): Win {
  const win = { start: s.start, end: s.start + s.width };
  return s.reversed ? mirror(win, duration) : win;
}

const MAX_BURST = 6;

/** Moves the scanner through its window and counts the grain sparks that fell due. */
export function advance(s: Scanner, dt: number): void {
  s.phase = (s.phase + s.rate * dt) % s.width;
  s.pos = place(s);
  s.spark += sparkRate(s.grain, s.rate) * dt;
  const n = Math.floor(s.spark);
  s.spark -= n;
  s.burst = Math.min(MAX_BURST, s.burst + n);
}

/** Peak of each of `n` equal slices of the recording, 0..1 (the stalks' heights). */
export function peaks(channels: readonly Float32Array[], n: number): Float32Array {
  const out = new Float32Array(n);
  const len = channels[0]?.length ?? 0;
  if (len === 0) return out;
  let top = 1e-9;
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i * len) / n);
    const to = Math.max(from + 1, Math.floor(((i + 1) * len) / n));
    let m = 0;
    for (const ch of channels) for (let k = from; k < to; k += 4) m = Math.max(m, Math.abs(ch[k] ?? 0));
    out[i] = m;
    top = Math.max(top, m);
  }
  for (let i = 0; i < n; i++) out[i] = out[i]! / top;
  return out;
}

/** Normalises the recording to a peak of 0.85 and fades its edges so a grain never clicks at either end. */
export function finish(channels: readonly Float32Array[], rate: number): Float32Array[] {
  let top = 1e-9;
  for (const ch of channels) for (let i = 0; i < ch.length; i++) top = Math.max(top, Math.abs(ch[i]!));
  const gain = 0.85 / top;
  const fadeIn = Math.floor(0.03 * rate);
  const fadeOut = Math.floor(0.25 * rate);
  return channels.map((ch) => {
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i++) {
      const left = ch.length - i;
      const f = Math.min(1, i / fadeIn, left / fadeOut);
      out[i] = ch[i]! * gain * f;
    }
    return out;
  });
}
