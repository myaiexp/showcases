// Groovebox data: the six tracks, the four original patterns A-D and the macro knobs

export interface TrackInfo {
  name: string;
  short: string;
  color: string;
  /** Channel volume in dB. */
  vol: number;
  /** Send levels (0..1) into the echo and reverb buses. */
  echo: number;
  verb: number;
}

export const TRACKS: readonly TrackInfo[] = [
  { name: 'Kick', short: 'KCK', color: '#ff6a3d', vol: -2, echo: 0, verb: 0.02 },
  { name: 'Snare', short: 'SNR', color: '#ffb52e', vol: -5, echo: 0.1, verb: 0.35 },
  { name: 'Clap', short: 'CLP', color: '#ff7eb6', vol: -7, echo: 0.3, verb: 0.45 },
  { name: 'Closed hat', short: 'CHH', color: '#46d3c4', vol: -6, echo: 0.1, verb: 0.05 },
  { name: 'Open hat', short: 'OHH', color: '#8ee08a', vol: -8, echo: 0.2, verb: 0.2 },
  { name: 'Acid bass', short: 'BAS', color: '#9a86ff', vol: -4, echo: 0.25, verb: 0.05 },
];

export const BASS = 5;
export const SLOTS = ['A', 'B', 'C', 'D'] as const;

export interface PatternDef {
  name: string;
  /** One 16-character row per track: x is a hit. */
  rows: readonly [string, string, string, string, string, string];
  /** The bass scale degree on each of the 16 steps. */
  degrees: readonly number[];
}

export const PATTERNS: readonly PatternDef[] = [
  {
    name: 'Four on the floor',
    rows: ['x...x...x...x...', '....x.......x...', '....x.......x..x', 'x.x.x.x.x.x.x.x.', '..x...x...x...x.', 'x..xx..x.x..xx.x'],
    degrees: [0, 0, 0, 0, 7, 0, 0, 3, 0, 5, 0, 0, 0, 7, 0, 2],
  },
  {
    name: 'Broken beat',
    rows: ['x..x..x...x..x..', '....x..x....x...', '............x...', 'xxxxxxxxxxxxxxxx', '......x.......x.', 'x.xx.x..x.x.xx.x'],
    degrees: [0, 0, 3, 3, 0, 5, 0, 0, 7, 0, 3, 0, 5, 8, 0, 2],
  },
  {
    name: 'Half-time',
    rows: ['x.......x..x....', '........x.......', '........x.......', 'x.x.x.x.x.x.x.xx', '..............x.', 'x.....x...x.x...'],
    degrees: [0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 3, 0, 7, 0, 0, 0],
  },
  {
    name: 'Drive',
    rows: ['xx..x..xx..x.x..', '....x.......x..x', '....x.......x...', 'x.xxx.xxx.xxx.xx', '.x...x...x...x.x', 'xxx.xx.xxx.xx.xx'],
    degrees: [0, 0, 7, 0, 0, 5, 0, 0, 3, 3, 0, 7, 0, 0, 9, 8],
  },
];

export type MacroId = 'tempo' | 'swing' | 'cutoff' | 'drive' | 'space' | 'echo';

export interface MacroInfo {
  id: MacroId;
  label: string;
  /** Starting position, 0..1. */
  start: number;
  /** The readout for a position. */
  fmt(n: number): string;
}

export const bpmOf = (n: number): number => Math.round(70 + n * 100);
export const swingOf = (n: number): number => n * 0.6;
/** The bass filter's cutoff in Hz: exponential from 180 Hz to 6 kHz (cards run at 22 kHz). */
export const cutoffOf = (n: number): number => 180 * Math.pow(6000 / 180, n);

const pct = (n: number): string => `${Math.round(n * 100)}%`;

export const MACROS: readonly MacroInfo[] = [
  { id: 'tempo', label: 'Tempo', start: 0.52, fmt: (n) => `${bpmOf(n)} bpm` },
  { id: 'swing', label: 'Swing', start: 0.4, fmt: (n) => pct(n) },
  { id: 'cutoff', label: 'Cutoff', start: 0.55, fmt: (n) => `${(Math.round(cutoffOf(n) / 10) * 10).toLocaleString('en')} Hz` },
  { id: 'drive', label: 'Drive', start: 0.35, fmt: (n) => pct(n) },
  { id: 'space', label: 'Space', start: 0.3, fmt: (n) => pct(n) },
  { id: 'echo', label: 'Echo', start: 0.28, fmt: (n) => pct(n) },
];
