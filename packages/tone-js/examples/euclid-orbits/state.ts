// Euclid Orbits model: what each ring is set to, what is heard, the selection (Tone-free)
import { PRESET } from './data.ts';
import { sameSpec, type RingSpec } from './euclid.ts';

export interface Model {
  /** What the panel and the picture's ghosts show: the latest edit of each ring. */
  desired: RingSpec[];
  /** What the sequences play right now: an edit lands here at the next bar line. */
  heard: RingSpec[];
  mute: boolean[];
  sel: number;
}

export function createModel(): Model {
  return {
    desired: PRESET.map((s) => ({ ...s })),
    heard: PRESET.map((s) => ({ ...s })),
    mute: PRESET.map(() => false),
    sel: 0,
  };
}

/** Rings whose latest edit is not yet heard. */
export const pendingRings = (m: Model): number[] =>
  m.desired.flatMap((d, i) => (sameSpec(d, m.heard[i]!) ? [] : [i]));
