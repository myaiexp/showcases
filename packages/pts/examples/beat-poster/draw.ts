// Paints the poster: cells, set type, the beat bloom and the BPM footer
import { Circle, Group, Polygon, Pt, Rectangle, Shaping, type CanvasForm } from 'pts';
import { breakWord, CAP, LEAD, sizeFor, type Rect, type WordMetrics } from './layout.ts';
import { pairFor } from './palette.ts';
import { PAD, type Poster } from './poster.ts';

export const FAMILY = 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';
const GUTTER = 3;

export interface Frame {
  width: number;
  height: number;
  /** Where the cells live, and the strip under it for the small print and the BPM. */
  sheet: Rect;
  footer: Rect;
  bpm: number;
  /** Set while a tap count is under way: shows "TAP 2" instead of the BPM. */
  taps: number;
  /** 1 right after a tap, falling to 0. */
  tapFlash: number;
  left: string;
}

export interface Painter {
  measure(words: string[]): WordMetrics[];
  paint(poster: Poster, f: Frame): void;
}

export function createPainter(form: CanvasForm): Painter {
  const ctx = form.ctx as CanvasRenderingContext2D;
  const font = (size: number, weight = '900'): void => void form.font(size, weight, 'normal', 1, FAMILY);

  /** Width per 1px of font size, measured at a size where hinting does not bend it. */
  const measure = (words: string[]): WordMetrics[] => {
    font(100);
    return words.map((w) => {
      const parts = breakWord(w);
      return { whole: form.getTextWidth(w) / 100, parts: parts ? parts.map((p) => form.getTextWidth(p) / 100) : [] };
    });
  };

  function bloom(poster: Poster, cell: Rect, color: string): void {
    const { kind, t, accent } = poster.bloom;
    const c = new Pt(cell.x + cell.w / 2, cell.y + cell.h / 2);
    const full = Math.min(cell.w, cell.h) * 0.5 * (accent ? 1 : 0.72);
    const r = full * (0.25 + 0.75 * Shaping.exponentialOut(t));
    ctx.globalAlpha = 0.42 * (1 - Shaping.cubicIn(t));
    form.fill(color).stroke(color, 2);
    if (kind === 'disc') form.circle(Circle.fromCenter(c, r));
    else if (kind === 'ring') form.fillOnly(false).stroke(color, Math.max(3, r * 0.18)).circle(Circle.fromCenter(c, r));
    else if (kind === 'square') form.rect(Rectangle.fromCenter(c, r * 1.7));
    else form.polygon(Polygon.fromCenter(c, r, 3).rotate2D(-Math.PI / 2, c));
    ctx.globalAlpha = 1;
  }

  function word(text: string, r: Rect, size: number, rot: boolean, lines: 1 | 2, color: string): void {
    const parts = (lines === 2 ? breakWord(text) : null) ?? [text];
    // The metrics are a prediction (and a fallback face may have been measured); the real width settles it.
    font(size);
    const room = (rot ? r.h : r.w) - 2 * PAD;
    const widest = Math.max(...parts.map((p) => form.getTextWidth(p)));
    if (widest > room) size = Math.max(1, (size * room) / widest);
    font(size);
    form.fillOnly(color);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const step = LEAD * size;
    ctx.save();
    if (rot) {
      // Quarter turn: lines run up the cell, the first one leftmost.
      ctx.translate(r.x + r.w - PAD - step * (parts.length - 1), r.y + r.h - PAD);
      ctx.rotate(-Math.PI / 2);
      parts.forEach((p, i) => form.text(new Pt(0, i * step), p));
    } else {
      const last = r.y + r.h - PAD;
      parts.forEach((p, i) => form.text(new Pt(r.x + PAD, last - step * (parts.length - 1 - i)), p));
    }
    ctx.restore();
  }

  function footer(poster: Poster, f: Frame): void {
    const { footer: r } = f;
    const { ink, strong } = poster.palette;
    form.fillOnly(ink).rect(Rectangle.fromTopLeft(new Pt(r.x, r.y), r.w, 3));
    const base = r.y + r.h;
    const big = Math.max(14, (r.h - 6) * 0.98);
    const label = f.taps > 0 ? `TAP ${f.taps}` : `${Math.round(f.bpm)} BPM`;
    font(big);
    const wBpm = form.getTextWidth(label);
    form.fillOnly(f.taps > 0 ? ink : strong).text(new Pt(r.x + r.w - wBpm, base - big * 0.04), label);
    // A dot that kicks on every beat: the bar is the clock, this is the pulse.
    const kick = 1 - Shaping.cubicOut(poster.bloom.t);
    const dot = big * (0.2 + 0.12 * kick);
    form.fillOnly(ink).circle(Circle.fromCenter(new Pt(r.x + r.w - wBpm - big * 0.4, base - big * 0.36), dot));
    const small = Math.min(Math.max(10, r.h * 0.4), 15);
    font(small, '800');
    const room = r.w - wBpm - big * 0.9;
    const text = form.getTextWidth(f.left) <= room ? f.left : '';
    form.fillOnly(ink).text(new Pt(r.x, base - small * 0.15), text);
  }

  return {
    measure,
    paint(poster, f) {
      const { field, ink } = poster.palette;
      form.fillOnly(field).rect(Rectangle.fromTopLeft(new Pt(0, 0), f.width, f.height));
      poster.slots.forEach((slot, rank) => {
        const r = slot.cur;
        const cell: Rect = { x: r.x + GUTTER, y: r.y + GUTTER, w: Math.max(2, r.w - 2 * GUTTER), h: Math.max(2, r.h - 2 * GUTTER) };
        const { fill, text } = pairFor(poster.palette, rank);
        form.fill(fill).stroke('rgba(0,0,0,0.16)', 1).rect(Group.fromArray([new Pt(cell.x, cell.y), new Pt(cell.x + cell.w, cell.y + cell.h)]));
        if (rank === poster.bloom.cell % poster.slots.length) bloom(poster, cell, text);
        const m = slot.metrics;
        word(slot.word, cell, sizeFor(cell, m, slot.set, PAD), slot.set.rot, slot.set.lines, text);
      });
      if (f.tapFlash > 0.02) {
        ctx.globalAlpha = f.tapFlash;
        form.fillOnly(false).stroke(ink, 5).rect(Rectangle.fromTopLeft(new Pt(2.5, 2.5), f.width - 5, f.sheet.y + f.sheet.h + 2));
        ctx.globalAlpha = 1;
      }
      footer(poster, f);
    },
  };
}
