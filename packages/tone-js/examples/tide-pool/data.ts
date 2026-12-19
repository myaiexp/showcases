// Tide Pool's original material: the four-chord tide, the five creatures, the palette
export const BPM = 80;
/** Seconds in one bar at BPM (4/4). */
export const BAR = (60 / BPM) * 4;
export const CARD_SECONDS = 12;

export interface Chord {
  name: string;
  /** Pitch classes the creatures and pebbles may sound. */
  pcs: readonly number[];
  /** The pad's four voices (MIDI), led smoothly from the chord before. */
  pad: readonly number[];
}

/** D major, a slow turn: Dmaj7, Bm7, Gmaj7 over a D pedal, Aadd9, back to D. */
export const CHORDS: readonly Chord[] = [
  { name: 'Dmaj7', pcs: [2, 6, 9, 1], pad: [50, 57, 61, 66] },
  { name: 'Bm7', pcs: [11, 2, 6, 9], pad: [47, 57, 62, 66] },
  { name: 'Gmaj7', pcs: [7, 11, 2, 6], pad: [47, 55, 62, 66] },
  { name: 'Aadd9', pcs: [9, 11, 1, 4], pad: [47, 57, 61, 64] },
];

export type Kind = 'turtle' | 'koi' | 'jelly' | 'star' | 'minnows';

export interface CreatureSpec {
  kind: Kind;
  /** Register as MIDI notes, inclusive. */
  lo: number;
  hi: number;
  /** Loop interval in seconds at BPM (a Tone time string would do; seconds keep tests simple). */
  interval: number;
  probability: number;
  /** Where it starts, in pool coordinates (-1..1 across and down). */
  home: readonly [number, number];
  /** How far it wanders, in pool coordinates. */
  roam: number;
  /** Notes sound this long, seconds. */
  hold: number;
  /** Body colour. */
  hue: number;
}

export const CREATURES: readonly CreatureSpec[] = [
  { kind: 'turtle', lo: 50, hi: 64, interval: BAR, probability: 0.6, home: [-0.5, 0.3], roam: 0.16, hold: 1.6, hue: 98 },
  { kind: 'koi', lo: 57, hi: 71, interval: BAR * 0.75, probability: 0.55, home: [0.42, -0.34], roam: 0.28, hold: 1.2, hue: 22 },
  { kind: 'jelly', lo: 62, hi: 76, interval: BAR * 1.5, probability: 0.6, home: [-0.12, -0.4], roam: 0.2, hold: 1.8, hue: 300 },
  { kind: 'star', lo: 69, hi: 83, interval: BAR * 2, probability: 0.8, home: [0.56, 0.42], roam: 0.08, hold: 1.4, hue: 8 },
  { kind: 'minnows', lo: 74, hi: 88, interval: BAR / 2, probability: 0.4, home: [-0.2, 0.5], roam: 0.34, hold: 0.7, hue: 190 },
];

/** Pebbles sound chord tones across this register. */
export const PEBBLE_LO = 57;
export const PEBBLE_HI = 88;

/** The card's scripted pebbles: seconds, pool coordinates. */
export const CARD_PEBBLES: readonly { t: number; u: number; v: number }[] = [
  { t: 4.1, u: 0.12, v: 0.1 },
  { t: 8.3, u: -0.45, v: -0.32 },
  { t: 10.4, u: 0.38, v: 0.28 },
];

/** A pitch class's colour: the circle of hues, one step of 30 degrees per semitone. */
export const hueOfMidi = (midi: number): number => (((midi % 12) + 12) % 12) * 30;
