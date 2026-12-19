// Vowel Choir material: the vowel table, six chords and the original eight-chord progression

export type Letter = 'a' | 'e' | 'i' | 'o' | 'u';

export interface Vowel {
  letter: Letter;
  /** How it sounds, shown in the chart. */
  say: string;
  /** First three formants in Hz (an adult male voice). */
  f1: number;
  f2: number;
  f3: number;
  /** Where the vowel sits on the chart, 0..1 (left = front of the mouth, top = closed). */
  x: number;
  y: number;
}

export const VOWELS: readonly Vowel[] = [
  { letter: 'i', say: 'ee', f1: 270, f2: 2290, f3: 3010, x: 0.12, y: 0.14 },
  { letter: 'u', say: 'oo', f1: 300, f2: 870, f3: 2240, x: 0.88, y: 0.14 },
  { letter: 'e', say: 'eh', f1: 530, f2: 1840, f3: 2480, x: 0.25, y: 0.5 },
  { letter: 'o', say: 'oh', f1: 570, f2: 840, f3: 2410, x: 0.75, y: 0.5 },
  { letter: 'a', say: 'ah', f1: 730, f2: 1090, f3: 2440, x: 0.5, y: 0.86 },
];

/** The trapezoid outline around the vowels, in chart coordinates. */
export const OUTLINE: readonly (readonly [number, number])[] = [
  [0.03, 0.04],
  [0.97, 0.04],
  [0.7, 0.97],
  [0.3, 0.97],
];

/** Each formant filter: a band-pass with its own Q and make-up gain (higher formants are weaker in a saw). */
export const BANDS = [
  { q: 5, gain: 1.2 },
  { q: 8, gain: 2.1 },
  { q: 10, gain: 2.8 },
] as const;

export interface Chord {
  name: string;
  root: string;
  /** Semitones above the root, spread over about two octaves. */
  intervals: number[];
}

export const CHORDS: readonly Chord[] = [
  { name: 'Dm', root: 'D3', intervals: [0, 7, 12, 15, 19] },
  { name: 'B\u266d', root: 'Bb2', intervals: [0, 7, 12, 14, 19] },
  { name: 'F', root: 'F3', intervals: [0, 7, 12, 16, 19] },
  { name: 'C', root: 'C3', intervals: [0, 7, 12, 14, 16] },
  { name: 'Gm', root: 'G3', intervals: [0, 7, 10, 14, 15] },
  { name: 'A', root: 'A2', intervals: [0, 7, 12, 16, 19] },
];

export const TEMPO = 72;
/** One chord lasts a half note. */
export const CHORD_S = (60 / TEMPO) * 2;

/** The Auto progression: a chord pad and the vowel the puck rests on while it sings. */
export const PROGRESSION: readonly { pad: number; vowel: Letter }[] = [
  { pad: 0, vowel: 'a' },
  { pad: 1, vowel: 'o' },
  { pad: 2, vowel: 'e' },
  { pad: 3, vowel: 'u' },
  { pad: 4, vowel: 'o' },
  { pad: 0, vowel: 'a' },
  { pad: 5, vowel: 'i' },
  { pad: 5, vowel: 'e' },
];

export const LOOP_S = PROGRESSION.length * CHORD_S;
