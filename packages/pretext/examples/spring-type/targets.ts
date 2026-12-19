// Pure word placement: where each word of a prepared text belongs
import {
  layoutWithLines,
  measureLineStats,
  type LayoutLine,
  type PreparedText,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';

export type Align = 'left' | 'center' | 'justify' | 'balance';
export interface WordTarget {
  seg: number;
  text: string;
  x: number;
  y: number;
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const sliceGraphemes = (s: string, from: number, to: number): string =>
  Array.from(graphemes.segment(s), (g) => g.segment).slice(from, to).join('');
const countGraphemes = (s: string): number => Array.from(graphemes.segment(s)).length;

interface Piece {
  seg: number;
  text: string;
  adv: number;
  partial: boolean;
  space: boolean;
}

/** The pieces of one line: segments from its start cursor to its end cursor, with advances. */
function linePieces(p: PreparedTextWithSegments, line: LayoutLine, ls: number): Piece[] {
  const { start, end } = line;
  const last = end.graphemeIndex > 0 ? end.segmentIndex : end.segmentIndex - 1;
  const out: Piece[] = [];
  for (let i = start.segmentIndex; i <= last && i < p.segments.length; i++) {
    const seg = p.segments[i]!;
    const kind = p.kinds[i]!;
    const from = i === start.segmentIndex ? start.graphemeIndex : 0;
    const to = i === end.segmentIndex && end.graphemeIndex > 0 ? end.graphemeIndex : countGraphemes(seg);
    const partial = from > 0 || to < countGraphemes(seg);
    const space = kind === 'space' || kind === 'preserved-space';
    if (kind !== 'text' && !space) continue;
    out.push({
      seg: i,
      text: partial ? sliceGraphemes(seg, from, to) : seg,
      adv: partial ? 0 : p.widths[i]! + ls,
      partial,
      space,
    });
  }
  while (out.length > 0 && out[out.length - 1]!.space) out.pop(); // trailing spaces hang
  // A line that starts or ends inside a segment: that piece takes what the line's own width leaves.
  const partials = out.filter((q) => q.partial);
  if (partials.length > 0) {
    const known = out.reduce((s, q) => s + q.adv, 0);
    const rest = Math.max(0, line.width - known + ls);
    const total = partials.reduce((s, q) => s + countGraphemes(q.text), 0) || 1;
    for (const q of partials) q.adv = (rest * countGraphemes(q.text)) / total;
  }
  return out;
}

/** Narrowest width, at most `maxWidth`, that keeps the line count `maxWidth` gives. */
export function balancedWidth(prepared: PreparedText, maxWidth: number): number {
  const count = measureLineStats(prepared, maxWidth).lineCount;
  let lo = 0;
  let hi = maxWidth;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (measureLineStats(prepared, mid).lineCount === count) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Every word's target (top-left of its box) for a column `width` wide. */
export function wordTargets(
  prepared: PreparedTextWithSegments,
  width: number,
  lineHeight: number,
  align: Align,
  letterSpacing: number,
): { words: WordTarget[]; width: number; height: number } {
  const w = align === 'balance' ? balancedWidth(prepared, width) : width;
  const { lines } = layoutWithLines(prepared, w, lineHeight);
  const words: WordTarget[] = [];
  lines.forEach((line, row) => {
    const pieces = linePieces(prepared, line, letterSpacing);
    const gaps = pieces.filter((q) => q.space).length;
    const slack = Math.max(0, w - line.width);
    const justify = align === 'justify' && row < lines.length - 1 && gaps > 0;
    let x = align === 'center' ? slack / 2 : 0;
    if (align === 'balance') x = (width - w) / 2;
    for (const q of pieces) {
      if (q.space) x += q.adv + (justify ? slack / gaps : 0);
      else {
        words.push({ seg: q.seg, text: q.text, x, y: row * lineHeight });
        x += q.adv;
      }
    }
  });
  return { words, width: w, height: lines.length * lineHeight };
}
