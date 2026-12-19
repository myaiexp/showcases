// Locale Lab's fitting policies: pure functions over prepared text
import {
  layoutNextLineRange,
  layoutWithLines,
  materializeLineRange,
  measureNaturalWidth,
  walkLineRanges,
  type LayoutCursor,
  type LayoutLineRange,
  type PreparedText,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';
import { materializeRichInlineLineRange, walkRichInlineLineRanges, type PreparedRichInline } from '@chenglou/pretext/rich-inline';
import type { Outcome } from './spec.ts';

/** One chip (or box) of a badge row: item index, text, left offset and its occupied width. */
export type BadgeFrag = { item: number; text: string; x: number; w: number };
export type Fit = { outcome: Outcome; px: number; lines: string[]; width: number; rows?: BadgeFrag[][] };
export type Sized = { px: number; p: PreparedTextWithSegments; ellW: number };
export type Rung = { text: string; p: PreparedText };

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const TAIL = /[\s\u00AD-]+$/;

/** Candidate strings for middle truncation: the whole text, then ever shorter heads + "…" + tails. */
export function ladderTexts(text: string): string[] {
  const g = [...graphemes.segment(text)].map((s) => s.segment);
  const out = [text];
  for (let k = g.length - 1; k >= 0; k--) {
    const head = Math.ceil(k / 2);
    const tail = k - head;
    out.push(`${g.slice(0, head).join('').trimEnd()}…${g.slice(g.length - tail).join('').trimStart()}`);
  }
  return out;
}

/** Tabs and titles: the longest candidate that fits, found by binary search on its natural width. */
export function middleTruncate(rungs: Rung[], maxW: number, px: number): Fit {
  let lo = 0;
  let hi = rungs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (measureNaturalWidth(rungs[mid]!.p) <= maxW) hi = mid;
    else lo = mid + 1;
  }
  const rung = rungs[lo]!;
  return { outcome: lo === 0 ? 'fits' : 'truncated', px, lines: [rung.text], width: measureNaturalWidth(rung.p) };
}

/** At most `maxLines` lines at `maxW`; when text remains, the last line is re-laid narrower so "…" fits. */
export function clampLines(p: PreparedTextWithSegments, maxW: number, maxLines: number, ellW: number): { lines: string[]; clipped: boolean } {
  const ranges: LayoutLineRange[] = [];
  let cur: LayoutCursor | undefined;
  let clipped = false;
  for (;;) {
    const r = layoutNextLineRange(p, maxW, cur);
    if (!r) break;
    if (ranges.length === maxLines) {
      clipped = true;
      break;
    }
    ranges.push(r);
    cur = r.end;
  }
  const lines = ranges.map((r) => materializeLineRange(p, r).text);
  if (clipped) {
    const from = ranges.length > 1 ? ranges[ranges.length - 2]!.end : undefined;
    const last = layoutNextLineRange(p, Math.max(1, maxW - ellW), from)!;
    lines[lines.length - 1] = `${materializeLineRange(p, last).text.replace(TAIL, '')}…`;
  }
  return { lines, clipped };
}

const widest = (p: PreparedTextWithSegments, w: number): number => layoutWithLines(p, w, 1).lines.reduce((m, l) => Math.max(m, l.width), 0);

/** Clamp as an outcome: whole text on one line fits, several lines wrapped, cut short clamped. */
export function fitClamp(p: PreparedTextWithSegments, maxW: number, maxLines: number, ellW: number, px: number): Fit {
  const { lines, clipped } = clampLines(p, maxW, maxLines, ellW);
  const outcome: Outcome = clipped ? 'clamped' : lines.length > 1 ? 'wrapped' : 'fits';
  return { outcome, px, lines, width: maxW };
}

/** Buttons: one line at the largest size that fits, else the floor size on up to two lines. */
export function fitButton(sizes: Sized[], texts: string, maxW: number): Fit {
  for (let i = 0; i < sizes.length; i++) {
    const s = sizes[i]!;
    if (measureNaturalWidth(s.p) <= maxW) return { outcome: i === 0 ? 'fits' : 'shrunk', px: s.px, lines: [texts], width: measureNaturalWidth(s.p) };
  }
  const floor = sizes[sizes.length - 1]!;
  const { lines, clipped } = clampLines(floor.p, maxW, 2, floor.ellW);
  return { outcome: clipped ? 'clamped' : 'wrapped', px: floor.px, lines, width: maxW };
}

/** Card title: the narrowest width that keeps the line count (binary search over walkLineRanges). */
export function balanceTitle(p: PreparedTextWithSegments, maxW: number, maxLines: number, ellW: number, px: number): Fit {
  const n = walkLineRanges(p, maxW, () => {});
  if (n <= 1) return { outcome: 'fits', px, lines: layoutWithLines(p, maxW, 1).lines.map((l) => l.text), width: widest(p, maxW) };
  if (n > maxLines) return { ...fitClamp(p, maxW, maxLines, ellW, px), outcome: 'clamped' };
  let lo = 0;
  let hi = maxW;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    if (walkLineRanges(p, mid, () => {}) <= n) hi = mid;
    else lo = mid;
  }
  return { outcome: 'wrapped', px, lines: layoutWithLines(p, hi, 1).lines.map((l) => l.text), width: widest(p, hi) };
}

/** Badge chips in a wrapping row: one row fits, more rows wrapped. Boxes are the gaps between chips. */
export function badgeRows(p: PreparedRichInline, maxW: number, px: number): Fit {
  const rows: BadgeFrag[][] = [];
  walkRichInlineLineRanges(p, maxW, (range) => {
    const line = materializeRichInlineLineRange(p, range);
    const row: BadgeFrag[] = [];
    let x = 0;
    for (const f of line.fragments) {
      x += f.gapBefore;
      if (row.length === 0 && f.text === '') x -= f.occupiedWidth;
      row.push({ item: f.itemIndex, text: f.text, x, w: f.occupiedWidth });
      x += f.occupiedWidth;
    }
    rows.push(row);
  });
  return { outcome: rows.length > 1 ? 'wrapped' : 'fits', px, lines: [], width: maxW, rows };
}
