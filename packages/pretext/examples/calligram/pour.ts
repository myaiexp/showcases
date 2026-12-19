// Pure layout: row spans inside a polygon, pouring text into them, fitting the size
import {
  layoutNextLineRange,
  prepareWithSegments,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';

export type Pt = [number, number];
export type Span = [number, number];
export type Word = { text: string; x: number };
export type PouredLine = { x: number; y: number; slot: number; px: number; lh: number; text: string; words: Word[]; last: boolean };

const EPS = 1e-3;

/** Spans of the polygon's interior along the horizontal line at `y`, left to right. */
function spansAt(poly: Pt[], y: number): Span[] {
  const xs: number[] = [];
  for (let i = 0, n = poly.length; i < n; i++) {
    const [ax, ay] = poly[i]!;
    const [bx, by] = poly[(i + 1) % n]!;
    if (ay <= y !== by <= y) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
  }
  xs.sort((a, b) => a - b);
  const out: Span[] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i]!, xs[i + 1]!]);
  return out;
}

function intersect(a: Span[], b: Span[]): Span[] {
  const out: Span[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const lo = Math.max(a[i]![0], b[j]![0]);
    const hi = Math.min(a[i]![1], b[j]![1]);
    if (hi > lo) out.push([lo, hi]);
    if (a[i]![1] < b[j]![1]) i++;
    else j++;
  }
  return out;
}

/**
 * The spans inside the polygon over the whole row [top, bottom]: what lies inside at the top edge,
 * the middle and the bottom edge, so a glyph box never pokes out. Neighbouring spans are kept at
 * least `sep` apart, and spans under `minW` are dropped.
 */
export function rowSpans(poly: Pt[], top: number, bottom: number, minW: number, sep = 0): Span[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of poly) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  const at = (y: number): Span[] => spansAt(poly, Math.min(hi - EPS, Math.max(lo + EPS, y)));
  const spans = intersect(intersect(at(top), at((top + bottom) / 2)), at(bottom));
  // Two spans either side of a narrow notch would set their words touching: keep `sep` between them.
  for (let i = 1; i < spans.length; i++) {
    const gap = spans[i]![0] - spans[i - 1]![1];
    if (gap < sep) {
      spans[i - 1]![1] -= (sep - gap) / 2;
      spans[i]![0] += (sep - gap) / 2;
    }
  }
  return spans.filter(([a, b]) => b - a >= minW);
}

/** The words of a line from its segments (adjacent text joins, spaces become gaps), and its gap count. */
function placeWords(p: PreparedTextWithSegments, start: LayoutCursor, end: LayoutCursor): { words: Array<Word & { gaps: number }>; gaps: number } {
  let last = end.segmentIndex - 1;
  while (last >= start.segmentIndex && p.kinds[last] === 'space') last--; // hangs past the line's end
  const words: Array<Word & { gaps: number }> = [];
  let x = 0;
  let gaps = 0;
  let cur: (Word & { gaps: number }) | null = null;
  for (let i = start.segmentIndex; i <= last; i++) {
    const kind = p.kinds[i]!;
    if (kind === 'space') {
      cur = null;
      gaps++;
    } else if (kind === 'text') {
      if (cur) cur.text += p.segments[i];
      else words.push((cur = { text: p.segments[i]!, x, gaps }));
    }
    x += p.widths[i]!;
  }
  return { words, gaps };
}

/** One type size the pour may use: its prepared handle, size, row height and narrowest span. */
export type Tier = { p: PreparedTextWithSegments; px: number; lh: number; minW: number };

/** Steps of the graded type that fills the narrow ends of a shape, as fractions of the main size. */
const GRADES = [1, 0.8, 0.64, 0.5];

/**
 * The main size and the smaller grades, each prepared once (memoised). Lines hand their cursor from
 * one grade to the next, which holds because a text's segments do not depend on its font size;
 * a grade whose segments differ anyway is left out.
 */
export function tiers(text: string, font: (px: number) => string, size: number, ratio: number): Tier[] {
  const out: Tier[] = [];
  for (const g of GRADES) {
    const px = Math.max(7, Math.round(size * g));
    if (out.some((t) => t.px === px)) continue;
    const p = prep(text, font(px));
    if (out.length && p.segments.length !== out[0]!.p.segments.length) continue;
    out.push({ p, px, lh: Math.round(px * ratio), minW: px * 2 });
  }
  return out;
}

/**
 * Pours the text into the polygon one row at a time. Each row tries the main size first: every
 * span takes a line from `layoutNextLineRange`, left to right, and the cursor carries on. Where
 * no span can hold the next word whole at that size (the narrow tips), the row is tried at the
 * smaller grades in turn, so the outline's ends fill with finer type. Lines are justified from the
 * segment widths (slack spread over the gaps), except the text's last line; a line with no gap is
 * centred in its span.
 */
export function pour(grades: Tier[], poly: Pt[]): { lines: PouredLine[]; done: boolean } {
  let top = Infinity;
  let bottom = -Infinity;
  for (const p of poly) {
    top = Math.min(top, p[1]);
    bottom = Math.max(bottom, p[1]);
  }
  const lines: PouredLine[] = [];
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
  let done = false;
  const finest = grades[grades.length - 1]!;
  let y = top;
  while (!done && y + finest.lh <= bottom + 0.5) {
    let placed = false;
    for (const t of grades) {
      if (y + t.lh > bottom + 0.5) continue;
      const row = setRow(t, rowSpans(poly, y, y + t.lh, t.minW, t.px * 0.8), y, cursor);
      if (row.lines.length === 0 && !row.done) continue;
      lines.push(...row.lines);
      cursor = row.cursor;
      done = row.done;
      y += t.lh;
      placed = true;
      break;
    }
    if (!placed) y += finest.lh;
  }
  if (!done) done = layoutNextLineRange(grades[0]!.p, 1e6, cursor) === null;
  return { lines, done };
}

/** One row at one size: a line in each span that holds its words whole. */
function setRow(t: Tier, spans: Span[], y: number, start: LayoutCursor): { lines: PouredLine[]; cursor: LayoutCursor; done: boolean } {
  const lines: PouredLine[] = [];
  let cursor = start;
  for (const [a, b] of spans) {
    const range = layoutNextLineRange(t.p, b - a, cursor);
    if (!range) return { lines, cursor, done: true };
    if (range.end.graphemeIndex > 0 || range.start.graphemeIndex > 0) continue;
    const { words, gaps } = placeWords(t.p, range.start, range.end);
    cursor = range.end;
    const last = cursor.segmentIndex >= t.p.segments.length;
    const slack = Math.max(0, b - a - range.width);
    const gap = !last && gaps > 0 ? slack / gaps : 0;
    const x = last ? a : gaps === 0 ? a + slack / 2 : a;
    const placedWords = words.map((w) => ({ text: w.text, x: x + w.x + w.gaps * gap }));
    lines.push({ x, y, slot: b - a, px: t.px, lh: t.lh, text: placedWords.map((w) => w.text).join(' '), words: placedWords, last });
    if (last) return { lines, cursor, done: true };
  }
  return { lines, cursor, done: false };
}

const memo = new Map<string, PreparedTextWithSegments>();

/** One prepared handle per text x font, bounded: a fit prepares a handful of sizes, a drag none. */
export function prep(text: string, font: string): PreparedTextWithSegments {
  const key = `${font}|${text}`;
  let p = memo.get(key);
  if (!p) {
    if (memo.size > 256) memo.clear();
    memo.set(key, (p = prepareWithSegments(text, font)));
  }
  return p;
}

/** The largest integer main size whose text fits the polygon (graded tips included); `min` if none does. */
export function fitSize(text: string, font: (px: number) => string, poly: Pt[], ratio: number, min = 9, max = 40): number {
  const fits = (n: number): boolean => pour(tiers(text, font, n, ratio), poly).done;
  let lo = min;
  let hi = max;
  if (!fits(lo)) return min;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  while (lo < max && fits(lo + 1)) lo++; // fitting is not strictly monotonic: take the largest
  return lo;
}

/**
 * The loosest leading, as a ratio of the size, at which the text still fits: a whole-pixel size
 * leaves part of the outline empty below the last line, and opening the leading spreads the rows
 * down into it, so the text reaches the outline's far end.
 */
export function fitLeading(text: string, font: (px: number) => string, poly: Pt[], size: number, min: number, max: number): number {
  const fits = (r: number): boolean => pour(tiers(text, font, size, r), poly).done;
  if (!fits(min)) return min;
  let lo = min;
  let hi = max;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}
