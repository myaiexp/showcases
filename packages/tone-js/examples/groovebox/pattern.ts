// Groovebox pattern model: step grid, bass degrees, pattern slots, queued switches, layout choice
import { BASS, PATTERNS, TRACKS, type PatternDef } from './data.ts';

export const STEPS = 16;
export const MIN_DEGREE = 0;
export const MAX_DEGREE = 9;

/** rows[track][step] is true when the step fires; degrees[step] is the bass degree there. */
export interface Pattern {
  rows: boolean[][];
  degrees: number[];
}

export interface Song {
  patterns: Pattern[];
  /** The slot playing now. */
  slot: number;
  /** A slot waiting for the next bar, or null. */
  queued: number | null;
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
/** MIDI note of degree 0: E1. */
export const BASS_ROOT = 28;

/** The MIDI note of a bass degree in E natural minor (degree 7 is the octave). */
export function bassMidi(degree: number): number {
  const d = clampDegree(degree);
  return BASS_ROOT + MINOR[d % 7]! + 12 * Math.floor(d / 7);
}

export function clampDegree(degree: number): number {
  return Math.max(MIN_DEGREE, Math.min(MAX_DEGREE, Math.round(degree)));
}

export function parsePattern(def: PatternDef): Pattern {
  return {
    rows: def.rows.map((r) => Array.from({ length: STEPS }, (_, i) => r[i] === 'x')),
    degrees: Array.from({ length: STEPS }, (_, i) => clampDegree(def.degrees[i] ?? 0)),
  };
}

export function emptyPattern(): Pattern {
  return { rows: TRACKS.map(() => new Array<boolean>(STEPS).fill(false)), degrees: new Array<number>(STEPS).fill(0) };
}

/** Flips a step and returns whether it is now on. */
export function toggleStep(p: Pattern, track: number, step: number): boolean {
  const row = p.rows[track]!;
  row[step] = !row[step];
  return row[step]!;
}

/** Sets a bass step's degree (clamped) and returns the degree stored. */
export function setDegree(p: Pattern, step: number, degree: number): number {
  p.degrees[step] = clampDegree(degree);
  return p.degrees[step]!;
}

/** A degree dragged `dy` pixels (up is positive) from where the drag began, `px` pixels per degree. */
export function dragDegree(start: number, dy: number, px = 9): number {
  return clampDegree(start + Math.round(dy / px));
}

export function createSong(): Song {
  return { patterns: PATTERNS.map(parsePattern), slot: 0, queued: null };
}

/** Asks for a slot at the next bar; asking for the playing slot cancels a pending switch. */
export function queueSlot(song: Song, slot: number): void {
  song.queued = slot === song.slot ? null : slot;
}

/** Switches at once (used while the Transport is stopped). */
export function jumpSlot(song: Song, slot: number): void {
  song.slot = slot;
  song.queued = null;
}

/** Step `step` is about to play: a queued slot takes over on step 0 only. Returns the pattern to play. */
export function advance(song: Song, step: number): Pattern {
  if (step === 0 && song.queued !== null) jumpSlot(song, song.queued);
  return song.patterns[song.slot]!;
}

/** What a step fires: the tracks that hit, and the bass degree if the bass does. */
export function hitsAt(p: Pattern, step: number): number[] {
  const out: number[] = [];
  for (let t = 0; t < p.rows.length; t++) if (p.rows[t]![step]) out.push(t);
  return out;
}

export type Layout = 'narrow' | 'wide';
/** Under 600px the panel shows track tabs, a pad grid and a mini overview. */
export function layoutFor(width: number): Layout {
  return width < 600 ? 'narrow' : 'wide';
}

export const isBass = (track: number): boolean => track === BASS;
