// Thermals terrain: seeded hills, rising thermals and lanterns as pure functions of x

/** Ground baseline (y grows downwards) and the width of one drawn chunk. */
export const BASE_Y = 300;
export const CHUNK = 512;
const THERMAL_CELL = 1300;
const LANTERN_CELL = 520;
/** Thermals rise to about this height and fade out below it. */
export const CEILING = -470;

/** A deterministic hash of an integer lattice point to 0..1. */
export function hash(n: number, seed: number): number {
  let h = Math.imul(n | 0, 0x27d4eb2d) ^ Math.imul((seed | 0) + 0x165667b1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** One octave of value noise: lattice spacing `step`, values in -1..1, continuous in x. */
function octave(x: number, step: number, seed: number): number {
  const u = x / step;
  const i = Math.floor(u);
  const t = smooth(u - i);
  const a = hash(i, seed) * 2 - 1;
  const b = hash(i + 1, seed) * 2 - 1;
  return a + (b - a) * t;
}

/** The ground's y at world x for a seed: three octaves of rolling hills, flat under the launch. */
export function heightAt(x: number, seed: number): number {
  const hills = octave(x, 460, seed) * 95 + octave(x, 190, seed + 7) * 42 + octave(x, 71, seed + 13) * 11;
  const launch = Math.min(1, Math.max(0, (x - 120) / 900));
  return BASE_Y + hills * launch - (1 - launch) * 10;
}

/** Heights of chunk `index` sampled every `step` px, both end points included (shared with the neighbours). */
export function chunkHeights(index: number, seed: number, step: number): number[] {
  const out: number[] = [];
  for (let x = index * CHUNK; x <= (index + 1) * CHUNK + 1e-6; x += step) out.push(heightAt(x, seed));
  return out;
}

export interface Thermal {
  id: number;
  x: number;
  halfWidth: number;
  /** Upward speed at the column's centre, px/s. */
  strength: number;
  /** Where the column ends (y, negative is up). */
  top: number;
}

function thermalOfCell(cell: number, seed: number): Thermal | null {
  if (cell < 0) return null;
  if (cell > 0 && hash(cell, seed + 101) > 0.9) return null;
  const x = cell * THERMAL_CELL + (cell === 0 ? 760 : 200 + hash(cell, seed + 102) * 700);
  return {
    id: cell,
    x,
    halfWidth: 110 + hash(cell, seed + 103) * 70,
    strength: 250 + hash(cell, seed + 104) * 110,
    top: CEILING + 40 - hash(cell, seed + 105) * 70,
  };
}

/** The thermals whose columns touch [x0, x1], left to right. */
export function thermalsIn(x0: number, x1: number, seed: number): Thermal[] {
  const out: Thermal[] = [];
  for (let cell = Math.floor((x0 - 260) / THERMAL_CELL); cell <= Math.floor((x1 + 260) / THERMAL_CELL); cell++) {
    const t = thermalOfCell(cell, seed);
    if (t && t.x + t.halfWidth >= x0 && t.x - t.halfWidth <= x1) out.push(t);
  }
  return out;
}

/** Upward air speed (px/s) at (x, y) from the given thermals: strongest in the middle, fading near the top. */
export function liftAt(thermals: readonly Thermal[], x: number, y: number): number {
  let lift = 0;
  for (const t of thermals) {
    const d = Math.abs(x - t.x) / t.halfWidth;
    if (d >= 1) continue;
    const fade = Math.min(1, Math.max(0, (y - t.top) / 140));
    lift = Math.max(lift, t.strength * (1 - d * d) * fade);
  }
  return lift;
}

export interface Lantern {
  id: number;
  x: number;
  y: number;
}

/** Lanterns hang over the hills (one cell in three has none) and one crowns each thermal. */
export function lanternsIn(x0: number, x1: number, seed: number): Lantern[] {
  const out: Lantern[] = [];
  for (let cell = Math.max(1, Math.floor(x0 / LANTERN_CELL) - 1); cell <= Math.floor(x1 / LANTERN_CELL); cell++) {
    if (hash(cell, seed + 201) < 0.34) continue;
    const x = cell * LANTERN_CELL + 60 + hash(cell, seed + 202) * (LANTERN_CELL - 120);
    const y = Math.max(CEILING + 60, heightAt(x, seed) - 110 - hash(cell, seed + 203) * 250);
    if (x >= x0 && x <= x1) out.push({ id: cell * 2, x, y });
  }
  for (const t of thermalsIn(x0, x1, seed)) {
    if (t.x >= x0 && t.x <= x1) out.push({ id: t.id * 2 + 1, x: t.x, y: t.top + 80 });
  }
  return out;
}
