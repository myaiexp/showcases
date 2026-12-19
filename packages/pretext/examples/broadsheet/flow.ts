// Pure layout: row intervals around obstacles, column flow with a carried cursor, headline fitting
import {
  layoutNextLineRange,
  materializeLineRange,
  measureLineStats,
  prepare,
  walkLineRanges,
  type LayoutCursor,
  type PreparedText,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';

export type Obstacle =
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number };

export type FlowLine = {
  col: number;
  para: number;
  x: number;
  y: number;
  w: number;
  text: string;
  justify: number;
};

type Span = [number, number];

/** Space kept between running text and a figure. */
export const GUTTER = 10;
/** Narrowest slot worth setting a line in: narrower ones hold a word or two and read as debris. */
export const MIN_SLOT = 96;

/** The horizontal extent an obstacle takes from the row band [top, bottom], or null. */
function blockedSpan(o: Obstacle, top: number, bottom: number, gutter: number): Span | null {
  if (o.kind === 'rect') {
    if (o.y >= bottom || o.y + o.h <= top) return null;
    return [o.x - gutter, o.x + o.w + gutter];
  }
  if (o.cy - o.r >= bottom || o.cy + o.r <= top) return null;
  // The band's widest point is where it comes closest to the centre.
  const dy = Math.min(Math.max(o.cy, top), bottom) - o.cy;
  const half = Math.sqrt(Math.max(0, o.r * o.r - dy * dy));
  return [o.cx - half - gutter, o.cx + half + gutter];
}

/** The column's free horizontal spans over a row band, left to right, each at least `minW` wide. */
export function freeIntervals(
  colX: number,
  colW: number,
  top: number,
  bottom: number,
  obstacles: Obstacle[],
  gutter: number,
  minW: number,
): Array<[number, number]> {
  let free: Span[] = [[colX, colX + colW]];
  for (const o of obstacles) {
    const b = blockedSpan(o, top, bottom, gutter);
    if (!b) continue;
    const next: Span[] = [];
    for (const [a, z] of free) {
      if (b[1] <= a || b[0] >= z) next.push([a, z]);
      else {
        if (b[0] > a) next.push([a, b[0]]);
        if (b[1] < z) next.push([b[1], z]);
      }
    }
    free = next;
  }
  return free.filter(([a, z]) => z - a >= minW);
}

/** Inner space segments of a line (not those hanging at either end), for word-spacing justification. */
function innerGaps(kinds: readonly string[], start: LayoutCursor, end: LayoutCursor): number {
  let lo = start.segmentIndex;
  let hi = end.graphemeIndex > 0 ? end.segmentIndex : end.segmentIndex - 1;
  while (lo <= hi && kinds[lo] === 'space') lo++;
  while (hi >= lo && kinds[hi] === 'space') hi--;
  let n = 0;
  for (let i = lo; i <= hi; i++) if (kinds[i] === 'space') n++;
  return n;
}

/**
 * Sets the paragraphs into the columns row by row. Each row's free spans (columns minus figures)
 * take one line each, left to right; the cursor carries on into the next column.
 */
export function flowColumns(
  paragraphs: PreparedTextWithSegments[],
  cols: Array<{ x: number; w: number }>,
  top: number,
  bottom: number,
  lineHeight: number,
  obstacles: Obstacle[],
  opts: { indent: number; dropCap?: { w: number; lines: number } },
): { lines: FlowLine[]; overflow: boolean } {
  const lines: FlowLine[] = [];
  const all = obstacles.slice();
  const cap = opts.dropCap;
  // Blocks [col0.x, col0.x + cap.w] once the gutter is added back.
  if (cap && cols[0]) {
    all.push({ kind: 'rect', x: cols[0].x - GUTTER, y: top, w: cap.w, h: cap.lines * lineHeight });
  }
  let para = 0;
  let cursor: LayoutCursor | undefined;

  for (let col = 0; col < cols.length && para < paragraphs.length; col++) {
    for (let y = top; y + lineHeight <= bottom + 0.01 && para < paragraphs.length; y += lineHeight) {
      const slots = freeIntervals(cols[col]!.x, cols[col]!.w, y, y + lineHeight, all, GUTTER, MIN_SLOT);
      for (const [a, z] of slots) {
        if (para >= paragraphs.length) break;
        let x = a;
        let w = z - a;
        if (!cursor && para > 0) {
          x += opts.indent;
          w -= opts.indent;
        }
        const p = paragraphs[para]!;
        const range = layoutNextLineRange(p, w, cursor);
        if (!range) {
          // Empty paragraph: skip it and offer this slot to the next one.
          para++;
          cursor = undefined;
          continue;
        }
        const line = materializeLineRange(p, range);
        const last = layoutNextLineRange(p, w, range.end) === null;
        const gaps = last ? 0 : innerGaps(p.kinds, range.start, range.end);
        lines.push({
          col,
          para,
          x,
          y,
          w,
          text: line.text,
          justify: gaps > 0 ? Math.max(0, (w - line.width) / gaps) : 0,
        });
        if (last) {
          para++;
          cursor = undefined;
        } else cursor = range.end;
      }
    }
  }
  return { lines, overflow: para < paragraphs.length };
}

/**
 * The largest font size (whole px) at which `text` takes at most `maxLines` lines in `maxWidth`,
 * and the narrowest width that keeps that line count (the balanced measure).
 */
export function fitHeadline(
  text: string,
  font: (px: number) => string,
  maxWidth: number,
  maxLines: number,
  minPx: number,
  maxPx: number,
): { px: number; width: number } {
  const handle = (px: number): PreparedText => prepare(text, font(px));
  let lo = minPx;
  let hi = maxPx;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (measureLineStats(handle(mid), maxWidth).lineCount <= maxLines) lo = mid;
    else hi = mid - 1;
  }
  const prepared = handle(lo);
  const count = measureLineStats(prepared, maxWidth).lineCount;
  // Narrowest width with the same line count: lines only get longer as the width shrinks.
  let a = 1;
  let b = Math.max(1, Math.floor(maxWidth));
  while (a < b) {
    const mid = Math.floor((a + b) / 2);
    if (measureLineStats(prepared, mid).lineCount <= count) b = mid;
    else a = mid + 1;
  }
  let widest = 0;
  walkLineRanges(prepared, b, (line) => (widest = Math.max(widest, line.width)));
  return { px: lo, width: Math.min(maxWidth, Math.ceil(widest)) };
}
