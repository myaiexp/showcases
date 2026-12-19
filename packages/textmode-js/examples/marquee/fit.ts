// Fitting a title to the sign: large bulbs, wrapped by word, compact bulbs, then the small font
//
// Pure: `width(tier, text)` says how many columns a string takes in a tier's font, so the choice
// can be tested without a sketch (main.ts feeds it `font.measureText`).

export type Tier = 'large' | 'compact' | 'small';

/** Rows a line takes in each tier. */
export const TIER_ROWS: Record<Tier, number> = { large: 7, compact: 7, small: 1 };
/** Blank rows between wrapped lines. */
export const LINE_GAP = 1;
const ORDER: Tier[] = ['large', 'compact', 'small'];

export interface TitleLine {
  text: string;
  /** Index of the line's first character in the whole title (the spell pattern counts from the title's start). */
  start: number;
  cols: number;
}

export interface TitlePlan {
  tier: Tier;
  lines: TitleLine[];
  rows: number;
  /** True when the title was split over more than one line. */
  wrapped: boolean;
}

export type Measure = (tier: Tier, text: string) => number;

/** Greedy word wrap: null when one word alone is wider than `maxCols`. */
function wrapWords(text: string, tier: Tier, maxCols: number, width: Measure): TitleLine[] | null {
  const lines: TitleLine[] = [];
  let cur = null as { text: string; start: number } | null;
  let at = 0;
  for (const word of text.split(' ')) {
    const start = at;
    at += word.length + 1;
    if (!word) continue;
    if (width(tier, word) > maxCols) return null;
    const joined: string = cur ? `${cur.text} ${word}` : word;
    if (cur && width(tier, joined) > maxCols) {
      lines.push({ ...cur, cols: width(tier, cur.text) });
      cur = { text: word, start };
    } else cur = cur ? { text: joined, start: cur.start } : { text: word, start };
  }
  if (cur) lines.push({ ...cur, cols: width(tier, cur.text) });
  return lines;
}

/** Splits a string at `maxCols` wherever it falls: the last resort for a word wider than the sign. */
function wrapChars(text: string, tier: Tier, maxCols: number, width: Measure): TitleLine[] {
  const lines: TitleLine[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || width(tier, text.slice(start, i + 1)) > maxCols) {
      const piece = text.slice(start, i);
      if (piece.trim()) lines.push({ text: piece.trim(), start: start + piece.indexOf(piece.trim()), cols: width(tier, piece.trim()) });
      start = i;
    }
  }
  return lines;
}

/**
 * The biggest bulbs that fit `maxCols` x `maxRows`: a tier on one line, else the same tier wrapped
 * by word, else the next smaller tier. The small font always answers: wrapped by word, or by
 * character when a single word is wider than the sign.
 */
export function fitTitle(text: string, maxCols: number, maxRows: number, width: Measure): TitlePlan {
  const title = text.trim() || ' ';
  for (const tier of ORDER) {
    const rows = TIER_ROWS[tier];
    if (tier === 'small') break;
    if (width(tier, title) <= maxCols && rows <= maxRows) {
      return { tier, lines: [{ text: title, start: 0, cols: width(tier, title) }], rows, wrapped: false };
    }
    const lines = wrapWords(title, tier, maxCols, width);
    if (lines && lines.length > 1) {
      const total = lines.length * rows + (lines.length - 1) * LINE_GAP;
      if (total <= maxRows) return { tier, lines, rows: total, wrapped: true };
    }
  }
  const one = width('small', title) <= maxCols;
  const lines = one ? [{ text: title, start: 0, cols: width('small', title) }] : (wrapWords(title, 'small', maxCols, width) ?? wrapChars(title, 'small', maxCols, width));
  return { tier: 'small', lines, rows: lines.length * (1 + LINE_GAP) - LINE_GAP, wrapped: lines.length > 1 };
}
