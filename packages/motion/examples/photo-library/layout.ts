// Pure maths: justified rows, pinch to column count, page and dismiss decisions, pan limits
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MIN_COLS = 2;
export const MAX_COLS = 6;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/**
 * Lays photos out in justified rows: every row but the last is scaled to span `width` exactly.
 * `cols` is how many photos of average shape a row should hold, so it sets the target row height.
 * Edges are rounded as a whole, so neighbouring photos never overlap or leave a seam.
 */
export function justify(aspects: readonly number[], width: number, gap: number, cols: number): { rects: Rect[]; height: number } {
  if (!aspects.length || width <= 0) return { rects: aspects.map(() => ({ x: 0, y: 0, w: 0, h: 0 })), height: 0 };
  const mean = aspects.reduce((s, a) => s + a, 0) / aspects.length;
  const target = (width - gap * (cols - 1)) / (cols * mean);
  const widthAt = (sum: number, n: number): number => sum * target + gap * (n - 1);

  const rows: number[][] = [];
  let row: number[] = [];
  let sum = 0;
  aspects.forEach((a, i) => {
    if (row.length) {
      const now = widthAt(sum, row.length);
      const next = widthAt(sum + a, row.length + 1);
      // Close the row when adding this photo overshoots by more than stopping now undershoots.
      if (next > width && Math.abs(next - width) > Math.abs(now - width)) {
        rows.push(row);
        row = [];
        sum = 0;
      }
    }
    row.push(i);
    sum += a;
  });
  rows.push(row);

  const rects: Rect[] = new Array<Rect>(aspects.length);
  let y = 0;
  rows.forEach((r, ri) => {
    const total = r.reduce((s, i) => s + aspects[i]!, 0);
    const fitted = (width - gap * (r.length - 1)) / total;
    // Pixels per unit of aspect ratio: the last row keeps the target height unless it would not fit.
    const unit = ri === rows.length - 1 ? Math.min(target, fitted) : fitted;
    const h = Math.round(unit);
    let cum = 0;
    r.forEach((i, k) => {
      const x0 = Math.round(cum + k * gap);
      cum += aspects[i]! * unit;
      const x1 = Math.round(cum + k * gap);
      rects[i] = { x: x0, y, w: x1 - x0, h };
    });
    y += h + gap;
  });
  return { rects, height: Math.max(0, y - gap) };
}

/** Column count for a pinch that started at `start` columns: spreading the fingers (scale > 1) zooms in. */
export function colsFromPinch(start: number, scale: number): number {
  return clamp(Math.round(start / Math.max(scale, 0.05)), MIN_COLS, MAX_COLS);
}

/** Seconds of release velocity added to the offset to find where a flick would come to rest. */
const PROJECT = 0.2;

/** -1, 0 or 1: the page a horizontal release lands on, from where its velocity would carry it. */
export function pageFromRelease(offsetX: number, velocityX: number, width: number, index: number, count: number): -1 | 0 | 1 {
  const projected = offsetX + velocityX * PROJECT;
  const d = projected < -width * 0.3 ? 1 : projected > width * 0.3 ? -1 : 0;
  return index + d < 0 || index + d >= count ? 0 : d;
}

/** Whether a downward release has travelled, or would travel, far enough to close the viewer. */
export function dismissFromRelease(offsetY: number, velocityY: number, height: number): boolean {
  return offsetY + velocityY * PROJECT > height * 0.22;
}

/** The last section whose top has passed `probe` pixels below the scroll position. */
export function activeIndex(tops: readonly number[], scrollTop: number, probe: number): number {
  let at = 0;
  tops.forEach((t, i) => {
    if (t <= scrollTop + probe) at = i;
  });
  return at;
}

/** Largest photo box that fits `w` x `h` minus `pad` on every side, keeping `aspect`. */
export function fitBox(aspect: number, w: number, h: number, pad: number): { w: number; h: number } {
  const aw = Math.max(1, w - pad * 2);
  const ah = Math.max(1, h - pad * 2);
  return aspect > aw / ah ? { w: Math.floor(aw), h: Math.max(1, Math.floor(aw / aspect)) } : { w: Math.max(1, Math.floor(ah * aspect)), h: Math.floor(ah) };
}

/** How far a photo of `frame` pixels, zoomed by `scale`, can be panned from centre inside a `stage`. */
export function panLimit(frame: number, stage: number, scale: number): number {
  return Math.max(0, (frame * scale - stage) / 2);
}

/** The scrollLeft that centres a thumbnail in a strip, kept inside the strip. */
export function centreScroll(thumbLeft: number, thumbWidth: number, viewWidth: number, contentWidth: number): number {
  return clamp(thumbLeft + thumbWidth / 2 - viewWidth / 2, 0, Math.max(0, contentWidth - viewWidth));
}
