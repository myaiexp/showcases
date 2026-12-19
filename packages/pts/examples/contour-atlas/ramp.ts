// Hypsometric tint: an Oklch ramp baked into lookup tables, applied one colour per grid node with a soft hillshade
import { Color } from 'pts';
import { H_MAX, METRES, type Field } from './heightfield.ts';

type Stop = [at: number, l: number, c: number, h: number];

/** Metres above the sea: lowland green, through straw and ochre, to sienna, grey rock and snow. */
const LAND: Stop[] = [
  [0, 0.86, 0.075, 150],
  [120, 0.88, 0.1, 128],
  [300, 0.88, 0.105, 100],
  [520, 0.8, 0.095, 76],
  [720, 0.7, 0.075, 52],
  [880, 0.74, 0.03, 40],
  [1000, 0.97, 0.008, 90],
];
/** Metres of depth: shallows to the deep. */
const SEA: Stop[] = [
  [0, 0.92, 0.04, 215],
  [250, 0.82, 0.06, 232],
  [600, 0.7, 0.08, 246],
];

const STEPS = 160;

/** Interpolates the stops in Oklch (so lightness and chroma move evenly) and returns rgb triples for `STEPS + 1` entries. */
function bake(stops: Stop[], span: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray((STEPS + 1) * 3);
  for (let s = 0; s <= STEPS; s++) {
    const at = (s / STEPS) * span;
    let k = 0;
    while (k < stops.length - 2 && at > stops[k + 1]![0]) k++;
    const a = stops[k]!;
    const b = stops[k + 1]!;
    const t = Math.min(1, Math.max(0, (at - a[0]) / (b[0] - a[0])));
    // toMode('rgb', true) gives 0..255 channels
    const c = Color.oklch(a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t).toMode('rgb', true);
    out[s * 3] = c[0]!;
    out[s * 3 + 1] = c[1]!;
    out[s * 3 + 2] = c[2]!;
  }
  return out;
}

export interface Ramp {
  land: Uint8ClampedArray;
  sea: Uint8ClampedArray;
  landSpan: number;
  seaSpan: number;
}

export function buildRamp(): Ramp {
  const landSpan = LAND[LAND.length - 1]![0];
  const seaSpan = SEA[SEA.length - 1]![0];
  return { land: bake(LAND, landSpan), sea: bake(SEA, seaSpan), landSpan, seaSpan };
}

/** The ramp colour at `metres` above (positive) or below (negative) sea level, as `#rrggbb`. */
export function rampHex(r: Ramp, metres: number): string {
  const land = metres >= 0;
  const lut = land ? r.land : r.sea;
  const span = land ? r.landSpan : r.seaSpan;
  const s = Math.min(STEPS, Math.round((Math.abs(metres) / span) * STEPS)) * 3;
  const hex = (v: number): string => v.toString(16).padStart(2, '0');
  return `#${hex(lut[s]!)}${hex(lut[s + 1]!)}${hex(lut[s + 2]!)}`;
}

/**
 * Writes one rgba pixel per node into `px` (an ImageData's bytes, cols x rows). Land is lit
 * from the north-west by the local slope; the sea is flat.
 */
export function tintField(f: Field, seaLevel: number, r: Ramp, px: Uint8ClampedArray): void {
  const { cols, rows, data } = f;
  for (let j = 0; j < rows; j++) {
    const j0 = Math.max(0, j - 1) * cols;
    const j1 = Math.min(rows - 1, j + 1) * cols;
    for (let i = 0; i < cols; i++) {
      const h = data[j * cols + i]!;
      const e = (h - seaLevel) * METRES;
      let shade = 1;
      let lut = r.sea;
      let idx: number;
      if (e >= 0) {
        lut = r.land;
        idx = Math.min(STEPS, Math.round((e / r.landSpan) * STEPS)) * 3;
        const gx = data[j * cols + Math.min(cols - 1, i + 1)]! - data[j * cols + Math.max(0, i - 1)]!;
        const gy = data[j1 + i]! - data[j0 + i]!;
        // a slope that faces the north-west light rises towards the south-east
        shade = 1 + Math.max(-0.2, Math.min(0.2, (gx + gy) * 3.2));
      } else {
        idx = Math.min(STEPS, Math.round((-e / r.seaSpan) * STEPS)) * 3;
      }
      const o = (j * cols + i) * 4;
      px[o] = lut[idx]! * shade;
      px[o + 1] = lut[idx + 1]! * shade;
      px[o + 2] = lut[idx + 2]! * shade;
      px[o + 3] = 255;
    }
  }
}

export const MAX_ELEVATION = (H_MAX - 0) * METRES;
