// Tide Pool harmony: chord tones per register, pebble radius to tone, smooth pad voicing
import { CHORDS, type Chord } from './data.ts';

/** Every note in [lo, hi] (MIDI) whose pitch class belongs to `chord`, ascending. */
export function chordTones(chord: Chord, lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let m = Math.ceil(lo); m <= hi; m++) if (chord.pcs.includes(((m % 12) + 12) % 12)) out.push(m);
  return out;
}

/** A pebble's tone from its distance `r` (0 centre .. 1 rim) among the chord tones of the register. */
export function pebbleTone(chord: Chord, r: number, lo: number, hi: number): number {
  const tones = chordTones(chord, lo, hi);
  const k = Math.min(tones.length - 1, Math.max(0, Math.floor(Math.min(1, Math.max(0, r)) * tones.length)));
  return tones[k]!;
}

/**
 * A creature's next note: one of the up-to-three tones nearest `last` (never `last` itself when
 * there is a choice), so lines wander by step and small leap instead of jumping the register.
 */
export function pickTone(tones: readonly number[], last: number | null, rand: () => number): number {
  if (tones.length === 0) throw new Error('no tones');
  if (last === null) return tones[Math.floor(rand() * tones.length)]!;
  const near = tones
    .filter((t) => t !== last)
    .sort((a, b) => Math.abs(a - last) - Math.abs(b - last))
    .slice(0, 3);
  return near.length ? near[Math.min(near.length - 1, Math.floor(rand() * near.length))]! : tones[0]!;
}

/** Which notes of the pad leave and which arrive when `from` gives way to `to`; shared notes ring on. */
export function padMoves(from: readonly number[], to: readonly number[]): { release: number[]; attack: number[] } {
  return { release: from.filter((n) => !to.includes(n)), attack: to.filter((n) => !from.includes(n)) };
}

/** Index of the chord sounding at transport `ticks`, a chord per two bars. */
export function chordIndexAt(ticks: number, ppq: number): number {
  const per = ppq * 8;
  return ((Math.floor(ticks / per) % CHORDS.length) + CHORDS.length) % CHORDS.length;
}

/** Frequency of MIDI note `m`. */
export const mtof = (m: number): number => 440 * 2 ** ((m - 69) / 12);
