// Patch Bay's four original presets: cables, knob settings and the card's scripted keys
import { patchOf, type Patch } from './patch.ts';

/** One played key: which of the 13 keys (0..12), when it goes down and how long it is held, in seconds. */
export interface Note {
  key: number;
  at: number;
  len: number;
}

export interface Preset {
  id: string;
  name: string;
  blurb: string;
  /** MIDI note of the strip's lowest key. */
  base: number;
  cables: readonly (readonly [string, string])[];
  knobs: Readonly<Record<string, number | string>>;
  score: readonly Note[];
}

export const CARD_SECONDS = 8;

/** Notes from [step, key, steps] rows: `step` and `steps` count in units of `unit` seconds, with a small gap before the next. */
const steps = (unit: number, rows: readonly (readonly [number, number, number])[]): Note[] =>
  rows.map(([s, key, n]) => ({ key, at: s * unit, len: n * unit * 0.85 }));

const bleepA = [[0, 0, 1], [2, 3, 1], [3, 7, 1], [6, 5, 1], [8, 10, 1], [10, 7, 1], [11, 12, 1], [14, 5, 1]] as const;
const bleepB = [[0, 0, 1], [2, 7, 1], [4, 10, 1], [5, 7, 1], [8, 5, 1], [9, 3, 1], [11, 0, 1], [12, 3, 1], [14, 12, 1]] as const;
const bleeps = [0, 1, 2, 3].flatMap((bar) => (bar % 2 ? bleepB : bleepA).map(([s, k, n]) => [s + bar * 16, k, n] as const));

const arp = [[0, 4, 7, 11, 12, 11, 7, 4], [5, 9, 12, 9, 5, 9, 12, 9], [2, 5, 9, 12, 9, 5, 9, 5], [7, 11, 12, 11, 7, 4, 0, 4]];
const plucks = arp.flatMap((bar, b) => bar.map((k, i) => [b * 8 + i, k, 1] as const));

export const PRESETS: readonly Preset[] = [
  {
    id: 'wobble',
    name: 'Wobble bass',
    blurb: 'LFO swings the filter under a saw and a sub',
    base: 40,
    cables: [
      ['vco1.out', 'vcf.in'], ['vco2.out', 'vcf.in'], ['lfo.out', 'vcf.cut'],
      ['env.out', 'vca.cv'], ['vcf.out', 'vca.in'], ['vca.out', 'out.in'],
    ],
    knobs: {
      'vco1.wave': 'sawtooth', 'vco2.wave': 'triangle', 'vco2.coarse': -12,
      'lfo.shape': 'sine', 'lfo.rate': 3.6,
      'vcf.freq': 260, 'vcf.res': 6, 'vcf.cut': 1700,
      'env.attack': 0.005, 'env.decay': 0.25, 'env.sustain': 0.75, 'env.release': 0.22,
      'vca.cv': 1, 'out.level': -5,
    },
    score: steps(0.25, [
      [0, 0, 2], [3, 0, 1], [4, 0, 2], [6, 3, 1], [7, 0, 1],
      [8, 5, 2], [11, 5, 1], [12, 3, 2], [14, 7, 1], [15, 5, 1],
      [16, 0, 2], [19, 0, 1], [20, 0, 2], [22, 3, 1], [23, 5, 1],
      [24, 7, 2], [27, 5, 1], [28, 3, 2], [30, 0, 2],
    ]),
  },
  {
    id: 'wind',
    name: 'Wind',
    blurb: 'Noise and a whistle through a resonant, drifting filter',
    base: 57,
    cables: [
      ['noise.out', 'vcf.in'], ['vco1.out', 'vcf.in'], ['lfo.out', 'vcf.cut'], ['env.out', 'vcf.cut'],
      ['env.out', 'vca.cv'], ['vcf.out', 'vca.in'], ['vca.out', 'delay.in'], ['delay.out', 'out.in'],
    ],
    knobs: {
      'noise.color': 'pink', 'vco1.wave': 'sine', 'vco1.coarse': 12,
      'lfo.shape': 'sine', 'lfo.rate': 0.35,
      'vcf.type': 'bandpass', 'vcf.freq': 700, 'vcf.res': 9, 'vcf.cut': 900,
      'env.attack': 1.1, 'env.decay': 0.6, 'env.sustain': 0.8, 'env.release': 1.8,
      'vca.cv': 0.9, 'delay.time': 0.38, 'delay.feedback': 0.55, 'delay.mix': 0.45, 'out.level': -3,
    },
    score: [{ key: 0, at: 0, len: 3.2 }, { key: 7, at: 3.4, len: 2.2 }, { key: 3, at: 5.8, len: 2 }],
  },
  {
    id: 'bleeps',
    name: 'Bleeps',
    blurb: 'A zapping square, FM from a sine, a filtered echo loop',
    base: 60,
    cables: [
      ['vco2.out', 'vco1.pitch'], ['env.out', 'vco1.pitch'], ['vco1.out', 'vca.in'], ['env.out', 'vca.cv'],
      ['vca.out', 'delay.in'], ['delay.out', 'out.in'], ['delay.out', 'vcf.in'], ['vcf.out', 'delay.in'],
    ],
    knobs: {
      'vco1.wave': 'square', 'vco1.pitch': 500, 'vco2.wave': 'sine', 'vco2.coarse': 12,
      'vcf.freq': 1500, 'vcf.res': 4, 'vcf.cut': 0,
      'env.attack': 0.002, 'env.decay': 0.12, 'env.sustain': 0, 'env.release': 0.08,
      'vca.cv': 0.9, 'delay.time': 0.19, 'delay.feedback': 0.35, 'delay.mix': 0.5, 'out.level': -6,
    },
    score: steps(0.125, bleeps),
  },
  {
    id: 'pluck',
    name: 'Pluck',
    blurb: 'A filter that snaps shut on every note, doubled an octave up',
    base: 48,
    cables: [
      ['vco1.out', 'vcf.in'], ['vco2.out', 'vcf.in'], ['lfo.out', 'vco2.pitch'], ['env.out', 'vcf.cut'],
      ['env.out', 'vca.cv'], ['vcf.out', 'vca.in'], ['vca.out', 'delay.in'], ['delay.out', 'out.in'],
    ],
    knobs: {
      'vco1.wave': 'sawtooth', 'vco2.wave': 'square', 'vco2.coarse': 12, 'vco2.pitch': 14,
      'lfo.shape': 'sine', 'lfo.rate': 0.5,
      'vcf.freq': 320, 'vcf.res': 3, 'vcf.cut': 3600,
      'env.attack': 0.002, 'env.decay': 0.34, 'env.sustain': 0, 'env.release': 0.3,
      'vca.cv': 1, 'delay.time': 0.375, 'delay.feedback': 0.42, 'delay.mix': 0.28, 'out.level': -5,
    },
    score: steps(0.25, plucks),
  },
];

export const patchOfPreset = (p: Preset): Patch => patchOf(p.cables);
