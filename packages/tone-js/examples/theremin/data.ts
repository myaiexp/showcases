// Theremin options: waves, snap modes, echo levels and the aurora palette
import type { SnapName } from './pitch.ts';

export const SNAPS: readonly { id: SnapName; label: string }[] = [
  { id: 'off', label: 'Free' },
  { id: 'pentatonic', label: 'Pentatonic' },
  { id: 'minor', label: 'Minor' },
];

export const WAVES = [
  { id: 'fatsine', label: 'Sine' },
  { id: 'fattriangle', label: 'Triangle' },
  { id: 'fatsawtooth', label: 'Saw' },
] as const;
export type WaveId = (typeof WAVES)[number]['id'];

/** Echo levels: wet amount and feedback of the ping-pong delay. */
export const ECHOES = [
  { label: 'Dry', wet: 0, feedback: 0.3 },
  { label: 'Soft', wet: 0.24, feedback: 0.38 },
  { label: 'Long', wet: 0.46, feedback: 0.55 },
] as const;

/** Hue of a pitch: deep violet at the low end, through blue and teal, to mint at the top. */
export const hueAt = (x: number): number => 288 - 138 * Math.min(1, Math.max(0, x));

/** Curtain colours, left to right: mint, teal, blue, violet, magenta (hue, lightness). */
export const CURTAINS: readonly (readonly [number, number])[] = [
  [150, 55],
  [178, 52],
  [212, 58],
  [268, 60],
  [315, 58],
];
