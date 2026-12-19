// Theremin pitch logic: x to frequency over three octaves, scale snapping, brightness and guides
export type SnapName = 'off' | 'pentatonic' | 'minor';

/** The lowest note of the field: A2. */
export const LO_HZ = 110;
export const OCTAVES = 3;
/** The field spans this many semitones from LO_HZ, so x=1 is A5. */
export const SPAN = OCTAVES * 12;

/** Allowed semitones above the root (A) within an octave, per snap mode. */
export const SCALES: Record<SnapName, readonly number[]> = {
  off: [],
  pentatonic: [0, 3, 5, 7, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export const semisToHz = (semis: number): number => LO_HZ * 2 ** (semis / 12);

/** Nearest allowed semitone to `semis` (anywhere in the field); unchanged when snap is off. */
export function snapSemis(semis: number, snap: SnapName): number {
  const s = Math.min(SPAN, Math.max(0, semis));
  const degrees = SCALES[snap];
  if (degrees.length === 0) return s;
  const base = Math.floor(s / 12) * 12;
  let best = 0;
  let bestD = Infinity;
  // The octave below, this one and the next, so a note near an octave line can pick either side.
  for (let o = -12; o <= 12; o += 12) {
    for (const d of degrees) {
      const c = base + o + d;
      if (c < 0 || c > SPAN) continue;
      const dist = Math.abs(c - s);
      if (dist < bestD) {
        bestD = dist;
        best = c;
      }
    }
  }
  return best;
}

export interface Pitch {
  /** The (snapped) semitone above LO_HZ, fractional when snap is off. */
  semis: number;
  hz: number;
}

/** x in 0..1 across the field to the sounding pitch. */
export function pitchAt(x: number, snap: SnapName): Pitch {
  const semis = snapSemis(clamp01(x) * SPAN, snap);
  return { semis, hz: semisToHz(semis) };
}

/** y in 0..1 (0 at the top) to brightness: the top is open and bright. */
export const brightnessAt = (y: number): number => 1 - clamp01(y);

/** Filter cutoff for a brightness; stays under 7 kHz so a 22050 Hz card renders the same. */
export const cutoffAt = (b: number): number => 240 * (6400 / 240) ** clamp01(b);

/** Vibrato depth in cents: still at the bottom, a shimmer at the top. */
export const vibratoCents = (b: number): number => 48 * clamp01(b) ** 1.4;

/** Glide time in seconds: continuous pitch follows closely, snapped notes slide between steps. */
export const glideFor = (snap: SnapName): number => (snap === 'off' ? 0.03 : 0.07);

export interface Guide {
  x: number;
  semis: number;
  /** An A: the root of the scale. */
  root: boolean;
}

/** Note guides for the field: every scale degree, or just the As and Es when snap is off. */
export function guides(snap: SnapName): Guide[] {
  const out: Guide[] = [];
  const degrees = SCALES[snap].length > 0 ? SCALES[snap] : [0, 7];
  for (let s = 0; s <= SPAN; s++) {
    if (degrees.includes(s % 12)) out.push({ x: s / SPAN, semis: s, root: s % 12 === 0 });
  }
  return out;
}
