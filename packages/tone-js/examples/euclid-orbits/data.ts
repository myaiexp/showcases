// Euclid Orbits data: the five rings, the preset 4 against 3 against 5, the chord walk, tempo and swing ranges
import type { RingSpec } from './euclid.ts';

export interface RingDef {
  name: string;
  voice: string;
  color: string;
  /** dB */
  vol: number;
  /** -1..1 */
  pan: number;
}

/** Outermost ring first. */
export const RINGS: readonly RingDef[] = [
  { name: 'Kick', voice: 'MembraneSynth', color: '#ff7a45', vol: -3, pan: 0 },
  { name: 'Clave', voice: 'MetalSynth', color: '#f2c14e', vol: -4, pan: -0.35 },
  { name: 'Shaker', voice: 'NoiseSynth', color: '#7fd1b9', vol: -2, pan: 0.4 },
  { name: 'Bass', voice: 'MonoSynth', color: '#6aa0ff', vol: -4, pan: 0 },
  { name: 'Bell', voice: 'FMSynth', color: '#d68cff', vol: -6, pan: 0.2 },
];

/** Four on the floor, three claves, ten shaker steps, a tresillo bass and a five-step bell. */
export const PRESET: readonly RingSpec[] = [
  { n: 4, k: 4, rot: 0 },
  { n: 3, k: 3, rot: 0 },
  { n: 10, k: 7, rot: 0 },
  { n: 8, k: 3, rot: 0 },
  { n: 5, k: 3, rot: 1 },
];

/** One chord per bar, four bars: Dm, Bbmaj7, Gm, A7. Tones are MIDI notes, low to high. */
export const CHORDS: readonly (readonly number[])[] = [
  [38, 41, 45, 48],
  [34, 38, 41, 45],
  [43, 46, 50, 53],
  [45, 49, 52, 55],
];

/** Which chord tone the bass walks to on its nth pulse of a bar. */
export const WALK = [0, 2, 3, 2, 0, 1, 2, 3];

/** Which chord tone (three octaves up) the bell rings: the arpeggio, then a ninth on top. */
export const ARP = [1, 2, 3, 4, 3, 2, 0, 2];

export const BARS = CHORDS.length;
export const BPM_MIN = 60;
export const BPM_MAX = 150;
export const BPM_START = 120;
/** Offline card: 120 bpm, four bars of two seconds. */
export const CARD_SECONDS = 8;
export const SWING_MAX = 0.6;

/** The MIDI note the bass plays on its `ord`th pulse of bar `bar`. */
export function bassNote(bar: number, ord: number): number {
  const chord = CHORDS[((bar % BARS) + BARS) % BARS]!;
  return chord[WALK[ord % WALK.length]! % chord.length]!;
}

/** The MIDI note the bell rings on its `ord`th pulse of bar `bar`: chord tones three octaves up, index 4 is the ninth. */
export function bellNote(bar: number, ord: number): number {
  const chord = CHORDS[((bar % BARS) + BARS) % BARS]!;
  const i = ARP[(ord + bar * 3) % ARP.length]!;
  return i === 4 ? chord[0]! + 38 : chord[i]! + 36;
}
