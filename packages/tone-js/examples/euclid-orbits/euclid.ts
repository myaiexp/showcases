// Euclidean rhythms: Bjorklund's pulses over steps, rotation, ring edits and where rings coincide (Tone-free)

/** One ring's rhythm: k pulses spread over n steps, then turned by rot steps. */
export interface RingSpec {
  n: number;
  k: number;
  rot: number;
}

export const N_MIN = 2;
export const N_MAX = 16;

/** The least common multiple of 1..16: every step of every ring lands on a whole number of these. */
export const GRID = 720720;

/** Bjorklund's algorithm: k pulses spread as evenly as possible over n steps, starting on a pulse. */
export function euclid(k: number, n: number): boolean[] {
  if (n <= 0) return [];
  if (k <= 0) return Array<boolean>(n).fill(false);
  if (k >= n) return Array<boolean>(n).fill(true);
  let a: number[][] = Array.from({ length: k }, () => [1]);
  let b: number[][] = Array.from({ length: n - k }, () => [0]);
  while (b.length > 1) {
    const m = Math.min(a.length, b.length);
    const merged = Array.from({ length: m }, (_, i) => [...a[i]!, ...b[i]!]);
    const rest = a.length > m ? a.slice(m) : b.slice(m);
    a = merged;
    b = rest;
  }
  return [...a, ...b].flat().map((v) => v === 1);
}

/** Turns a pattern later by `rot` steps (negative turns it earlier); the pattern wraps. */
export function rotate<T>(pattern: readonly T[], rot: number): T[] {
  const n = pattern.length;
  if (n === 0) return [];
  const r = ((rot % n) + n) % n;
  return pattern.map((_, i) => pattern[(i - r + n) % n]!);
}

/** The steps a ring plays: its Euclidean pattern, rotated. */
export function ringPattern(s: RingSpec): boolean[] {
  return rotate(euclid(s.k, s.n), s.rot);
}

/** The step indexes of the pulses, in order. */
export function hitSteps(pattern: readonly boolean[]): number[] {
  const out: number[] = [];
  pattern.forEach((on, i) => on && out.push(i));
  return out;
}

/** A pattern as text for the panel: x for a pulse, a dot for a rest. */
export const patternText = (pattern: readonly boolean[]): string => pattern.map((on) => (on ? 'x' : '.')).join('');

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Keeps a spec legal: 2..16 steps, 0..n pulses, rotation within one turn. */
export function clampSpec(s: RingSpec): RingSpec {
  const n = clamp(Math.round(s.n), N_MIN, N_MAX);
  const k = clamp(Math.round(s.k), 0, n);
  const rot = ((Math.round(s.rot) % n) + n) % n;
  return { n, k, rot };
}

/** Moves one field of a spec by `d` and keeps it legal. Changing n may pull k and rot back into range. */
export function nudge(s: RingSpec, what: keyof RingSpec, d: number): RingSpec {
  if (what === 'n') {
    const n = clamp(s.n + d, N_MIN, N_MAX);
    return n === s.n ? s : clampSpec({ n, k: s.k, rot: s.rot });
  }
  if (what === 'k') return clampSpec({ ...s, k: clamp(s.k + d, 0, s.n) });
  return clampSpec({ ...s, rot: s.rot + d });
}

export const sameSpec = (a: RingSpec, b: RingSpec): boolean => a.n === b.n && a.k === b.k && a.rot === b.rot;

/** For each step, how many pulses came before it: the index of the note a pulse plays within the bar. */
export function ordinals(pattern: readonly boolean[]): number[] {
  let c = 0;
  return pattern.map((on) => (on ? c++ : c));
}

/** Where a spec's pulses fall in the bar, as whole numbers of GRID (0 up to GRID). */
export const hitGrid = (s: RingSpec): number[] => hitSteps(ringPattern(s)).map((i) => (i * GRID) / s.n);

export interface Coincidence {
  /** Position in the bar, 0..1. */
  at: number;
  /** The rings that strike together there, in ring order. */
  rings: number[];
}

/** The moments in a bar when two or more of the (unmuted) rings strike at once, in order. */
export function coincidences(specs: readonly RingSpec[], muted: readonly boolean[] = []): Coincidence[] {
  const at = new Map<number, number[]>();
  specs.forEach((s, ring) => {
    if (muted[ring]) return;
    for (const g of hitGrid(s)) at.set(g, [...(at.get(g) ?? []), ring]);
  });
  return [...at.entries()]
    .filter(([, rings]) => rings.length > 1)
    .sort((a, b) => a[0] - b[0])
    .map(([g, rings]) => ({ at: g / GRID, rings }));
}
