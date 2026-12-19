// Grain Field's original material: the 8 s recording's chords and melody, the settings' labels, the palette
export interface Chord {
  /** Seconds into the recording. */
  at: number;
  notes: string[];
  /** A plucked low root (kept under 170 Hz so it also rings at the 22050 Hz card rate). */
  root: string;
}

/** Am9, Fmaj7, Cmaj7, G6/9: two seconds each, voiced close and open. */
export const CHORDS: readonly Chord[] = [
  { at: 0, notes: ['A3', 'C4', 'E4', 'B4'], root: 'A2' },
  { at: 2, notes: ['F3', 'A3', 'C4', 'E4'], root: 'F2' },
  { at: 4, notes: ['E3', 'G3', 'B3', 'D4'], root: 'C3' },
  { at: 6, notes: ['D3', 'G3', 'B3', 'E4'], root: 'G2' },
];

export interface Note {
  at: number;
  note: string;
  dur: number;
  vel: number;
}

/** A small bell-pluck tune over the chords. */
export const MELODY: readonly Note[] = [
  { at: 0.5, note: 'E5', dur: 0.4, vel: 0.7 },
  { at: 1.0, note: 'A5', dur: 0.4, vel: 0.8 },
  { at: 1.5, note: 'B5', dur: 0.4, vel: 0.6 },
  { at: 2.5, note: 'C6', dur: 0.4, vel: 0.8 },
  { at: 3.0, note: 'A5', dur: 0.4, vel: 0.6 },
  { at: 3.5, note: 'F5', dur: 0.4, vel: 0.7 },
  { at: 4.0, note: 'G5', dur: 0.4, vel: 0.7 },
  { at: 4.5, note: 'E5', dur: 0.4, vel: 0.6 },
  { at: 5.0, note: 'G5', dur: 0.4, vel: 0.8 },
  { at: 5.5, note: 'B5', dur: 0.4, vel: 0.7 },
  { at: 6.0, note: 'D6', dur: 0.4, vel: 0.8 },
  { at: 6.5, note: 'B5', dur: 0.4, vel: 0.6 },
  { at: 7.0, note: 'A5', dur: 0.4, vel: 0.7 },
  { at: 7.4, note: 'G5', dur: 0.4, vel: 0.5 },
];

export const PITCH_LABELS = ['−8ve', '−5th', 'unison', '+5th', '+8ve'];

export interface Drift {
  label: string;
  /** GrainPlayer playbackRate: how fast the scanner walks the window, and how often grains start. */
  rate: number;
}

export const DRIFTS: readonly Drift[] = [
  { label: 'slow', rate: 0.35 },
  { label: 'walk', rate: 1 },
  { label: 'run', rate: 2.2 },
];

/** Amber and lilac scanners over a dusk meadow. */
export const PALETTE = {
  sky: ['#0a1214', '#0f1d1b', '#142824'],
  stalk: '#3f7d6b',
  stalkDim: '#2a5246',
  fingers: ['#ffc46b', '#c4a6ff'],
  tape: '#f3ead7',
  ink: 'rgba(214, 235, 224, 0.62)',
} as const;
