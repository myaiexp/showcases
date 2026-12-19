// Life Score data: the scale, tempo range, card settings and palette (original, Tone-free)
import { ROWS } from './life.ts';

/** D minor pentatonic over two octaves, lowest first; row r (top is 0) plays MIDI[ROWS - 1 - r]. */
export const MIDI = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72] as const;
export const midiOfRow = (r: number): number => MIDI[ROWS - 1 - r]!;
/** The bass sits an octave under its cell. */
export const bassMidiOfRow = (r: number): number => midiOfRow(r) - 12;
export const freqOfMidi = (m: number): number => 440 * 2 ** ((m - 69) / 12);

export const TEMPO = { min: 60, max: 180, start: 112 } as const;

/** The card: a seeded soup at 144 bpm, six bars of 16 steps = 10 seconds. */
export const CARD = { seed: 4177, density: 0.34, bpm: 144, seconds: 10 } as const;
/** Soup for the first load of the full view. */
export const START_SEED = 90210;

/** Hue (degrees) for each row: warm low, cool high. */
export const rowHue = (r: number): number => 18 + ((ROWS - 1 - r) / (ROWS - 1)) * 200;
