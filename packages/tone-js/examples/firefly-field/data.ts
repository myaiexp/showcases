// Firefly Field data: the six fireflies (voice, chirp rhythm, flight path), the panning model, timings
/** The one place the card and the full view choose their panning model: 'HRTF', or 'equalpower' as the fallback. */
export const PANNING_MODEL: 'HRTF' | 'equalpower' = 'HRTF';

export const BPM = 96;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const CARD_SECONDS = 10;
/** Panner positions are refreshed at this rate, each with a short ramp, so timelines stay small. */
export const PLACE_HZ = 30;

export interface Firefly {
  name: string;
  /** Chirp pitch in Hz and the ratio it glides up by (one pentatonic step). */
  hz: number;
  lift: number;
  /** Whether the chirp is a double tweet. */
  double: boolean;
  harmonicity: number;
  index: number;
  /** Loop interval (Tone time), the chance each pass chirps, and when the loop starts (seconds). */
  interval: string;
  probability: number;
  offset: number;
  /** Flight: orbit radius r0 +- rAmp (metres), bearing speed w (rad/s), start bearing, height h0 +- hAmp. */
  r0: number;
  rAmp: number;
  rRate: number;
  w: number;
  phase: number;
  h0: number;
  hAmp: number;
  hRate: number;
  /** Glow colour, as an r,g,b triple. */
  rgb: readonly [number, number, number];
  /** Breathing rate of the idle glow. */
  pulse: number;
}

// D major pentatonic, spread over the six: the chorus is a chord.
export const FIREFLIES: readonly Firefly[] = [
  { name: 'Ember', hz: 880, lift: 1.122, double: true, harmonicity: 1.5, index: 1.6, interval: '2n', probability: 0.6, offset: 0.2, r0: 4.6, rAmp: 1.4, rRate: 0.31, w: 0.11, phase: 0.3, h0: -0.3, hAmp: 0.4, hRate: 0.43, rgb: [255, 214, 120], pulse: 1.3 },
  { name: 'Wisp', hz: 1174.66, lift: 1.122, double: false, harmonicity: 1.5, index: 1.2, interval: '2n.', probability: 0.72, offset: 0.9, r0: 6.2, rAmp: 1.6, rRate: 0.23, w: -0.075, phase: 1.2, h0: -0.15, hAmp: 0.35, hRate: 0.37, rgb: [196, 244, 140], pulse: 1.0 },
  { name: 'Lantern', hz: 739.99, lift: 1.189, double: true, harmonicity: 2, index: 2.2, interval: '1m', probability: 0.8, offset: 1.4, r0: 3.9, rAmp: 1.1, rRate: 0.35, w: 0.09, phase: 2.5, h0: -0.5, hAmp: 0.35, hRate: 0.29, rgb: [255, 190, 110], pulse: 0.8 },
  { name: 'Sprig', hz: 987.77, lift: 1.189, double: false, harmonicity: 1.5, index: 1.8, interval: '2n', probability: 0.5, offset: 0.55, r0: 7.0, rAmp: 1.4, rRate: 0.19, w: -0.06, phase: 3.6, h0: -0.25, hAmp: 0.35, hRate: 0.47, rgb: [150, 236, 190], pulse: 1.5 },
  { name: 'Hush', hz: 587.33, lift: 1.122, double: true, harmonicity: 2, index: 2.4, interval: '1m.', probability: 0.9, offset: 2.1, r0: 5.3, rAmp: 1.5, rRate: 0.27, w: 0.07, phase: 4.5, h0: -0.4, hAmp: 0.4, hRate: 0.33, rgb: [240, 226, 130], pulse: 0.9 },
  { name: 'Dew', hz: 659.25, lift: 1.122, double: false, harmonicity: 1, index: 2, interval: '1m', probability: 0.7, offset: 1.1, r0: 4.2, rAmp: 1.0, rRate: 0.41, w: -0.1, phase: 5.5, h0: -0.2, hAmp: 0.35, hRate: 0.39, rgb: [170, 240, 220], pulse: 1.15 },
];

export const FLY_COUNT = FIREFLIES.length;
