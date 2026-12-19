// Poster type layout: seeded random, word breaking and the type size a word gets
import { Group, Pt, Typography } from 'pts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** How a word is set: turned a quarter, on one line or two. */
export interface Setting {
  rot: boolean;
  lines: 1 | 2;
}

/** Text widths for one word per 1px of font size: the whole string, then each half of a two-line break. */
export interface WordMetrics {
  whole: number;
  parts: number[];
}

/** Cap height and line step in em for Inter's uppercase; the poster sets capitals only. */
export const CAP = 0.73;
export const LEAD = 0.86;

/** Small seeded generator: Num.seed is page-wide, so the poster keeps its own sequence. */
export function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Splits at the space nearest the middle; null when the word is a single token. */
export function breakWord(word: string): [string, string] | null {
  let best = -1;
  for (let i = 0; i < word.length; i++) {
    if (word[i] === ' ' && (best < 0 || Math.abs(i - word.length / 2) < Math.abs(best - word.length / 2))) best = i;
  }
  return best < 0 ? null : [word.slice(0, best), word.slice(best + 1)];
}

/** The font size at which the word's set block fills the box: the smaller of the height and width limits. */
export function sizeFor(box: Rect, m: WordMetrics, s: Setting, pad: number): number {
  const w = (s.rot ? box.h : box.w) - 2 * pad;
  const h = (s.rot ? box.w : box.h) - 2 * pad;
  if (w <= 0 || h <= 0) return 1;
  const width = s.lines === 2 && m.parts.length ? Math.max(...m.parts) : m.whole;
  const byHeight = Typography.fontSizeToBox(1 / (CAP + LEAD * (s.lines - 1)))(
    Group.fromArray([new Pt(0, 0), new Pt(w, h)]),
  );
  return Math.max(1, Math.min(byHeight, w / Math.max(width, 0.01)));
}

/** The setting that gives the word the largest type in this cell. */
export function bestSetting(box: Rect, m: WordMetrics, pad: number): Setting {
  let best: Setting = { rot: false, lines: 1 };
  let top = 0;
  for (const rot of [false, true]) {
    for (const lines of m.parts.length ? ([1, 2] as const) : ([1] as const)) {
      const size = sizeFor(box, m, { rot, lines }, pad);
      // Turned type must win clearly, or the poster fills with sideways words.
      const bonus = rot ? 1 / 1.12 : 1;
      if (size * bonus > top) {
        top = size * bonus;
        best = { rot, lines };
      }
    }
  }
  return best;
}
