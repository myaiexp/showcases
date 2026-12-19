// Bounce Garden data: scales, droppers, the garden preset and the palette
import type { LedgeSpec } from './sim.ts';

export interface ScaleDef {
  name: string;
  /** Semitones above the root. */
  steps: readonly number[];
}

export const SCALES: readonly ScaleDef[] = [
  { name: 'Meadow', steps: [0, 2, 4, 7, 9] },
  { name: 'Dusk', steps: [0, 3, 5, 7, 10] },
  { name: 'Fern', steps: [0, 2, 3, 5, 7, 9, 10] },
  { name: 'Mist', steps: [0, 2, 4, 6, 8, 10] },
];

export interface DropperDef {
  name: string;
  color: string;
  glow: string;
}

/** One per voice kind: a bell, a plucked string and a wood block. */
export const DROPPERS: readonly DropperDef[] = [
  { name: 'Bell', color: '#ffdf8e', glow: '255,223,142' },
  { name: 'String', color: '#ff9a82', glow: '255,154,130' },
  { name: 'Wood', color: '#86e3c6', glow: '134,227,198' },
];

/** The order balls are released in, one per beat. */
export const DROP_ORDER = [0, 1, 2, 1, 0, 2] as const;

export const DEFAULT_BPM = 96;
export const BPM_RANGE = [56, 152] as const;

/** A cascade under the three droppers; leaves room for three drawn ledges. */
export const GARDEN: readonly LedgeSpec[] = [
  [0.08, 0.3, 0.36, 0.38],
  [0.4, 0.55, 0.12, 0.64],
  [0.4, 0.27, 0.62, 0.34],
  [0.68, 0.52, 0.5, 0.6],
  [0.7, 0.24, 0.86, 0.3],
  [0.95, 0.5, 0.74, 0.62],
  [0.04, 0.8, 0.3, 0.88],
  [0.3, 0.74, 0.6, 0.82],
  [0.94, 0.84, 0.7, 0.78],
];

export const PALETTE = {
  skyTop: '#07110f',
  skyMid: '#0f211c',
  skyLow: '#1a3326',
  ledge: '#cfe4bd',
  ledgeHot: '#ffd27a',
  grass: '120,200,140',
  star: '230,240,215',
  ink: '#e9f1dc',
};

/** Release times (seconds) and droppers for a run at `bpm`, the first after a short breath. */
export function dropPlan(bpm: number, until: number, from = 0.2): { t: number; dropper: number }[] {
  const beat = 60 / bpm;
  const out: { t: number; dropper: number }[] = [];
  for (let i = 0; from + i * beat < until; i++) out.push({ t: from + i * beat, dropper: DROP_ORDER[i % DROP_ORDER.length]! });
  return out;
}
