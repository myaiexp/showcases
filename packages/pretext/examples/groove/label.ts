// Fits a line of text inside the label's circle, row by row at chord widths
import { layoutNextLineRange, materializeLineRange, measureLineStats, prepareWithSegments, type LayoutCursor, type PreparedTextWithSegments } from '@chenglou/pretext';

export type LabelLine = { text: string; y: number };
export type LabelFit = { size: number; lineHeight: number; lines: LabelLine[]; fits: boolean };

const memo = new Map<string, PreparedTextWithSegments>();
function prep(text: string, font: string): PreparedTextWithSegments {
  const key = `${font}|${text}`;
  let p = memo.get(key);
  if (!p) {
    if (memo.size > 256) memo.clear();
    memo.set(key, (p = prepareWithSegments(text, font)));
  }
  return p;
}

/** Row width available at the vertical band [y, y + lh] of a text area of radius `ar`, `maxY` tall each way. */
export function chord(y: number, lh: number, ar: number, maxY: number): number {
  const m = Math.max(Math.abs(y), Math.abs(y + lh));
  if (m > maxY || m >= ar) return 0;
  return 2 * Math.sqrt(ar * ar - m * m) - 2;
}

/** Lays the text at one size into `rows` rows centred on y = 0, or reports that it does not fit. */
function layRows(text: string, font: string, size: number, rows: number, ar: number, maxY: number): LabelFit {
  const lh = Math.round(size * 1.18);
  const p = prep(text, font);
  const lines: LabelLine[] = [];
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
  let whole = true;
  let ended = false;
  for (let k = 0; k < rows && !ended; k++) {
    const y = -(rows * lh) / 2 + k * lh;
    const w = chord(y, lh, ar, maxY);
    if (w < size * 1.5) continue;
    const range = layoutNextLineRange(p, w, cursor);
    if (!range) {
      ended = true;
      break;
    }
    if (range.start.graphemeIndex > 0 || range.end.graphemeIndex > 0) whole = false;
    lines.push({ text: materializeLineRange(p, range).text.trim(), y: y + lh / 2 });
    cursor = range.end;
  }
  const consumed = ended || layoutNextLineRange(p, 1e6, cursor) === null;
  return { size, lineHeight: lh, lines, fits: consumed && whole };
}

/**
 * The largest whole-pixel size at which `text` fits the label: for each size the row count is
 * tried upward from what measureLineStats says the widest row needs, and the largest size wins.
 */
export function fitLabel(text: string, font: (px: number) => string, labelR: number, min = 6): LabelFit {
  const ar = labelR * 0.74;
  const maxY = labelR * 0.56;
  const tryAt = (s: number): LabelFit | null => {
    const lh = Math.round(s * 1.18);
    const most = Math.max(1, Math.floor((2 * maxY) / lh));
    const widest = chord(-lh / 2, lh, ar, maxY);
    if (widest < s * 1.5) return null;
    const first = Math.max(1, measureLineStats(prep(text, font(s)), widest).lineCount);
    for (let n = first; n <= most; n++) {
      const f = layRows(text, font(s), s, n, ar, maxY);
      if (f.fits) return f;
    }
    return null;
  };
  let lo = min;
  let hi = Math.max(min, Math.min(26, Math.floor(ar * 0.5)));
  let best = tryAt(lo);
  if (!best) return layRows(text, font(min), min, Math.max(1, Math.floor((2 * maxY) / Math.round(min * 1.18))), ar, maxY);
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const f = tryAt(mid);
    if (f) {
      best = f;
      lo = mid;
    } else hi = mid - 1;
  }
  return best;
}
