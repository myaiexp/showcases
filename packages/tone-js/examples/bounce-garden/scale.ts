// Bounce Garden pitch: ledge length to a scale note, longer is lower
import { SCALES } from './data.ts';

export const ROOT_MIDI = 57;
export const OCTAVES = 3;
/** Ledge lengths (normalised) that map to the top and bottom of the range. */
export const LEN_SHORT = 0.07;
export const LEN_LONG = 0.5;

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Every midi note of scale `steps` from the root up OCTAVES octaves, ascending. */
export function scaleNotes(steps: readonly number[]): number[] {
  const out: number[] = [];
  for (let o = 0; o < OCTAVES; o++) for (const s of steps) out.push(ROOT_MIDI + 12 * o + s);
  out.push(ROOT_MIDI + 12 * OCTAVES);
  return out;
}

/** Midi note for a ledge of length `len` on scale index `scale`: a longer ledge is never higher. */
export function noteForLength(len: number, scale: number): number {
  const notes = scaleNotes(SCALES[scale % SCALES.length]!.steps);
  const t = Math.min(1, Math.max(0, (len - LEN_SHORT) / (LEN_LONG - LEN_SHORT)));
  return notes[Math.round((1 - t) * (notes.length - 1))]!;
}

export const midiToHz = (m: number): number => 440 * 2 ** ((m - 69) / 12);

export const noteName = (m: number): string => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;

/** Octave-folds `hz` into (lo, hi], keeping its pitch class (hi should be about 2 * lo). */
export function foldHz(hz: number, lo: number, hi: number): number {
  while (hz > hi) hz /= 2;
  while (hz <= lo) hz *= 2;
  return hz;
}
