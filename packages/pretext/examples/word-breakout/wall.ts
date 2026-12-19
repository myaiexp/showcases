// Pure layout: a paragraph's words as brick rectangles, keyed by original word index
import { layout, layoutWithLines, measureLineStats, prepare, prepareWithSegments, type PreparedTextWithSegments } from '@chenglou/pretext';

export type Brick = { index: number; text: string; x: number; y: number; w: number; h: number; line: number };
export type Area = { w: number; h: number };

/** Row height for a font string: 1.3 times its pixel size, whole pixels. */
export function wallLineHeight(font: string): number {
  return Math.round(Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 16) * 1.3);
}

const memo = new Map<string, PreparedTextWithSegments>();

/** One prepared handle per text x font, bounded: a level removes at most ~70 words. */
function prep(text: string, font: string): PreparedTextWithSegments {
  const key = `${font}|${text}`;
  let p = memo.get(key);
  if (!p) {
    if (memo.size > 256) memo.clear();
    memo.set(key, (p = prepareWithSegments(text, font)));
  }
  return p;
}

/**
 * The living words laid out at the area's width, one brick per word. A line's words come from its
 * segments: adjacent text segments (a word and its punctuation) join, a space ends the word, and
 * x is the sum of the `widths` before it. Words keep the index they have in `words`, so the
 * remaining bricks can be matched to their old rectangles after one is removed.
 */
export function buildWall(words: string[], alive: boolean[], area: Area, font: string): Brick[] {
  const idx: number[] = [];
  words.forEach((_, i) => alive[i] && idx.push(i));
  if (idx.length === 0) return [];
  const lh = wallLineHeight(font);
  const p = prep(idx.map((i) => words[i]).join(' '), font);
  const out: Brick[] = [];
  let k = 0;
  layoutWithLines(p, area.w, lh).lines.forEach((line, li) => {
    const end = line.end.segmentIndex + (line.end.graphemeIndex > 0 ? 1 : 0);
    let x = 0;
    let cur: Brick | null = null;
    for (let s = line.start.segmentIndex; s < end; s++) {
      const kind = p.kinds[s]!;
      const w = p.widths[s]!;
      if (kind === 'space') cur = null;
      else if (kind === 'text') {
        if (cur) {
          cur.text += p.segments[s];
          cur.w += w;
        } else {
          // a word that began on the previous line (broken inside) keeps its index
          const continued = s === line.start.segmentIndex && line.start.graphemeIndex > 0;
          const index = continued ? idx[Math.max(0, k - 1)]! : idx[k++]!;
          out.push((cur = { index, text: p.segments[s]!, x, y: li * lh, w, h: lh, line: li }));
        }
      }
      x += w;
    }
  });
  for (const b of out) b.w = Math.min(b.w, area.w - b.x);
  return out;
}

/** The largest whole-pixel size at which the whole paragraph fits the area (`min` if none does). */
export function fitWallSize(words: string[], area: Area, fontOf: (px: number) => string, min = 9, max = 34): number {
  const text = words.join(' ');
  const fits = (px: number): boolean => layout(prepare(text, fontOf(px)), area.w, wallLineHeight(fontOf(px))).height <= area.h;
  if (!fits(min)) return min;
  let lo = min;
  let hi = max;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** The widest line of the whole paragraph set within `maxW`: the wall's width, however many words die. */
export function wallWidth(words: string[], font: string, maxW: number): number {
  return Math.min(maxW, Math.ceil(measureLineStats(prepare(words.join(' '), font), maxW).maxLineWidth));
}
