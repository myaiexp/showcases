// Marquee light patterns and colours: pure functions from a bulb's place in the title and the time
//
// A pattern maps one bulb (its FIGcharacter, its row and column inside it, its place on the sign)
// to a brightness: 0 is dark, 1 full, above 1 a white-hot flare. main.ts calls these from the
// `charColor` resolver of figText, once per drawn bulb per frame.

export type PatternId = 'chase' | 'sparkle' | 'wave' | 'flash' | 'spell';
export type ColorSet = 'warm' | 'gold' | 'redwhite' | 'pink';
export type Rgb = [number, number, number];

export const PATTERNS: { id: PatternId; label: string }[] = [
  { id: 'spell', label: 'Spell' },
  { id: 'chase', label: 'Chase' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'wave', label: 'Wave' },
  { id: 'flash', label: 'Flash' },
];

export const COLOR_SETS: { id: ColorSet; label: string; swatch: string }[] = [
  { id: 'warm', label: 'Warm white', swatch: '#ffd9a0' },
  { id: 'gold', label: 'Gold', swatch: '#ffb41e' },
  { id: 'redwhite', label: 'Red and white', swatch: '#ff3c3c' },
  { id: 'pink', label: 'Neon pink', swatch: '#ff46aa' },
];

/** The part of FigTextCellContext a pattern reads, plus where the sign puts the bulb. */
export interface BulbCell {
  inputIndex: number;
  lineIndex: number;
  subRow: number;
  subCol: number;
  col: number;
  row: number;
}

export interface PatternEnv {
  /** Seconds since the sketch started. */
  time: number;
  /** Seconds since the title or pattern last changed. */
  age: number;
  /** Columns per bitmap column of the font in use (1 or 2), so spacing reads the same in both. */
  pitch: number;
  /** For each title character, how many letters (not spaces) come before it; and the letter count. */
  ranks: number[];
  letters: number;
}

/** A stable pseudo-random number in [0, 1) from three integers. */
export function hash3(a: number, b: number, c: number): number {
  let h = (Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519) ^ Math.imul(c + 97, 3266489917)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** For each character, the number of letters before it, and the count of letters. */
export function spellRanks(text: string): { ranks: number[]; letters: number } {
  const ranks: number[] = [];
  let n = 0;
  for (const ch of text) {
    ranks.push(n);
    if (ch !== ' ') n++;
  }
  return { ranks, letters: n };
}

/** Seconds each letter waits for the one before it, and the time the finished word holds lit. */
export function spellStep(letters: number): number {
  return Math.min(0.32, 3.4 / Math.max(letters, 1));
}
const SPELL_HOLD = 2.6;
const SPELL_DARK = 0.7;

/** Length of one spell cycle: the letters lighting one by one, the held word, a dark beat. */
export function spellCycle(letters: number): number {
  return letters * spellStep(letters) + SPELL_HOLD + SPELL_DARK;
}

const smooth = (x: number): number => x * x * (3 - 2 * x);

/** Brightness (0 to about 1.5) of one bulb under a pattern. */
export function bulbLevel(pattern: PatternId, cell: BulbCell, env: PatternEnv): number {
  const slot = Math.floor(cell.subCol / env.pitch);
  const along = (cell.col / env.pitch) | 0;
  switch (pattern) {
    case 'chase': {
      // Diagonal bands march across the lettering: two bulbs lit, one fading, three dark.
      const v = (((along + cell.row * 1.5 - env.time * 9) % 6) + 6) % 6;
      return v < 2 ? 1 : v < 3 ? 0.5 : 0.16;
    }
    case 'sparkle': {
      const phase = hash3(cell.inputIndex, cell.subRow, slot) * 6.283;
      const rate = 1.2 + hash3(slot, cell.subRow, cell.inputIndex + 7) * 3.2;
      const s = 0.5 + 0.5 * Math.sin(env.time * rate + phase);
      return 0.14 + 0.86 * s ** 5;
    }
    case 'wave': {
      const s = 0.5 + 0.5 * Math.sin(along * 0.2 - env.time * 3.4 + cell.row * 0.45);
      return 0.12 + 0.88 * s ** 1.6;
    }
    case 'flash': {
      // Letters take turns: even ones on the beat, odd ones off it, with a soft decay.
      const beat = env.time / 0.5;
      const on = (Math.floor(beat) + cell.inputIndex) % 2 === 0;
      const decay = 1 - (beat % 1) * 0.35;
      return on ? decay : 0.1;
    }
    case 'spell': {
      const cycle = spellCycle(env.letters);
      const ph = env.age % cycle;
      const step = spellStep(env.letters);
      const litAt = (env.ranks[cell.inputIndex] ?? 0) * step;
      if (ph < litAt || ph > cycle - SPELL_DARK) return 0;
      const since = ph - litAt;
      const flare = since < 0.35 ? 1.5 * (1 - smooth(since / 0.35)) : 0;
      // Once the word is complete it shimmers gently so the lit sign never looks frozen.
      const shimmer = 0.9 + 0.1 * Math.sin(env.time * 4 + along * 0.6 + cell.row);
      return Math.max(shimmer, flare);
    }
  }
}

/** The glow every bulb gets for a moment when the title or colour changes (0 when settled). */
export function changeFlare(age: number): number {
  return age < 0.7 ? 1.4 * (1 - smooth(Math.max(age, 0) / 0.7)) : 0;
}

/**
 * How a tapped bulb behaves: 1 while healthy; after a tap at `killedAt` it pops, stutters like a
 * failing filament for about a second, then stays dark until fixed.
 */
export function bulbHealth(killedAt: number | undefined, now: number): number {
  if (killedAt === undefined) return 1;
  const age = now - killedAt;
  if (age < 0.06) return 1.5;
  if (age > 1) return 0;
  const frame = Math.floor(age * 22);
  return hash3(frame, 3, 5) < 1 - age * 0.9 ? 1 - age * 0.5 : 0;
}

/** The bulb colour of each one-colour set. */
const SET_RGB: Record<Exclude<ColorSet, 'redwhite'>, Rgb> = { warm: [255, 205, 130], gold: [255, 168, 28], pink: [255, 50, 160] };

/** The colour of a bulb at a brightness: the set's colour scaled down, shading to white above 1. */
export function bulbColor(set: ColorSet, cell: BulbCell, pitch: number, level: number): Rgb {
  const parity = (Math.floor(cell.subCol / pitch) + cell.subRow) & 1;
  const base: Rgb = set === 'redwhite' ? (parity ? [255, 238, 222] : [255, 36, 40]) : SET_RGB[set];
  const dim = Math.max(0, Math.min(level, 1));
  const white = Math.max(0, Math.min((level - 1) / 0.5, 1));
  const k = dim ** 1.2;
  return base.map((c) => Math.round((c * k) * (1 - white * 0.7) + 255 * white * 0.7 * Math.min(k, 1))) as Rgb;
}
