// Drawing the print: desk, paper, registration marks, plotted strokes in chunks, travel dashes, pen head and title block
import type { SVGForm } from 'pts';
import type { Layout, Rect } from './compose.ts';
import { partial, penAt, type Pen, type Plan, type Poster, type Stroke } from './plan.ts';

export const INKS = [
  { name: 'Prussian', hex: '#1d3262' },
  { name: 'Vermilion', hex: '#d1432a' },
  { name: 'Viridian', hex: '#17775f' },
];
export const DESK = '#2b2825';
const PAPER = '#f3edde';
const GREY = '#8d8571';
const TEXT = '#4b4538';
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
/** Strokes are drawn in chunks of this many; see chunkWidth. */
const CHUNK = 40;
const PEN_WIDTH = 1.15;
const TITLES = ['Overlap study', 'Nine eclipses', 'Crossed circles', 'Slow weather', 'Glass houses', 'Orchard plan', 'Paper moons', 'Tide table'];

export const titleFor = (seed: number): string => TITLES[Math.abs(seed) % TITLES.length]!;
export const plateNo = (seed: number): string => String(seed % 10000).padStart(4, '0');

/** Millimetres of pen line at 96 px per inch, shown as metres. */
export const metres = (px: number): string => ((px * 0.2646) / 1000).toFixed(1);

const box = (r: Rect): number[][] => [
  [r.x, r.y],
  [r.x + r.w, r.y + r.h],
];

/**
 * Finished chunks keep an identical path string from frame to frame, so the SVG reconciler leaves
 * their elements alone: SVGContext2D merges same-style strokes into one path, and two widths a
 * hundredth of a pixel apart (invisible) break the run at every chunk edge.
 */
const chunkWidth = (i: number): number => PEN_WIDTH + (Math.floor(i / CHUNK) % 2) * 0.01;

const ptsCache = new WeakMap<Stroke, number[][]>();
function ptsOf(s: Stroke): number[][] {
  let p = ptsCache.get(s);
  if (!p) {
    p = [];
    for (let i = 0; i < s.xy.length; i += 2) p.push([s.xy[i]!, s.xy[i + 1]!]);
    ptsCache.set(s, p);
  }
  return p;
}

function paper(form: SVGForm, lay: Layout): void {
  const s = lay.sheet;
  form.fillOnly('rgba(0,0,0,0.16)').rect(box({ x: s.x + 7, y: s.y + 9, w: s.w, h: s.h }));
  form.fillOnly('rgba(0,0,0,0.22)').rect(box({ x: s.x + 3, y: s.y + 4, w: s.w, h: s.h }));
  form.fillOnly(PAPER).rect(box(s));
  // Registration crosses at the corners of the drawing area, and the rule above the title block.
  const a = lay.art;
  form.strokeOnly(GREY, 0.8);
  for (const [x, y] of [[a.x, a.y], [a.x + a.w, a.y], [a.x, a.y + a.h], [a.x + a.w, a.y + a.h]] as const) {
    form.line([[x - 5, y], [x + 5, y]]);
    form.line([[x, y - 5], [x, y + 5]]);
  }
  const b = lay.block;
  form.line([[b.x, b.y], [b.x + b.w, b.y]]);
}

/** Three dots for the narrow title block, centred between the plate number and the stroke count (a dot's x each). */
export function inkDots(width: number, size: number, count: string): number[] {
  const char = size * 0.6; // MONO's advance
  const mid = ('PLATE 0000'.length * char + width - count.length * char) / 2;
  return INKS.map((_, i) => mid + (i - 1) * 14);
}

function titleBlock(form: SVGForm, lay: Layout, poster: Poster, pen: Pen, finished: boolean): void {
  const b = lay.block;
  const plan = poster.plan;
  const small = lay.compact ? 9 : 10;
  form.fillOnly(GREY).font(small, '500', 'normal', 1, MONO).alignText('left', 'alphabetic');
  form.text([b.x, b.y + small + 5], `PLATE ${plateNo(poster.seed)}`);
  form.fillOnly(TEXT).font(lay.compact ? 15 : 19, '600', 'italic', 1, SERIF);
  form.text([b.x, b.y + b.h - 2], titleFor(poster.seed));

  const active = plan.strokes[Math.min(pen.index, plan.strokes.length - 1)]?.ink ?? 0;
  form.font(small, '500', 'normal', 1, MONO);
  const shown = finished ? plan.strokes.length : Math.min(plan.strokes.length, pen.done);
  const count = `${shown} / ${plan.strokes.length} strokes`;
  if (!lay.compact) {
    // The legend: three pens, the one in the carriage underlined.
    const x0 = b.x + b.w * 0.4;
    INKS.forEach((ink, i) => {
      const x = x0 + i * 104;
      form.strokeOnly(ink.hex, 3, 'miter', 'butt').line([[x, b.y + 13], [x + 18, b.y + 13]]);
      form.fillOnly(finished || i !== active ? GREY : TEXT).text([x + 24, b.y + 17], ink.name.toUpperCase());
      if (!finished && i === active) form.strokeOnly(TEXT, 1).line([[x + 24, b.y + 21], [x + 24 + ink.name.length * 6.2, b.y + 21]]);
    });
  } else {
    // Placed for the finished count, so they stay put while the number grows.
    const xs = inkDots(b.w, small, `${plan.strokes.length} / ${plan.strokes.length} strokes`);
    INKS.forEach((ink, i) => form.fillOnly(ink.hex).point([b.x + xs[i]!, b.y + 10], 4, 'circle'));
  }
  form.fillOnly(TEXT).alignText('right', 'alphabetic');
  form.text([b.x + b.w, b.y + small + 5], count);
  form.fillOnly(GREY).text([b.x + b.w, b.y + b.h - 2], finished ? `${metres(plan.drawn)} m of line` : `pen ${active + 1} of 3`);
  form.alignText('left', 'alphabetic');
}

function travels(form: SVGForm, plan: Plan, pen: Pen): void {
  form.dash([3, 4]);
  for (let k = 0; k < 4; k++) {
    const j = pen.done - k;
    const s = plan.strokes[j];
    const prev = plan.strokes[j - 1];
    if (!s || !prev || j < 1) continue;
    const ax = prev.xy[prev.xy.length - 2]!;
    const ay = prev.xy[prev.xy.length - 1]!;
    if (Math.hypot(s.xy[0]! - ax, s.xy[1]! - ay) < 5) continue;
    form.strokeOnly(`rgba(75,69,56,${0.4 - k * 0.09})`, 0.8).line([[ax, ay], [s.xy[0]!, s.xy[1]!]]);
  }
  form.dash(false);
}

function penHead(form: SVGForm, pen: Pen, ink: string): void {
  const lift = pen.down ? 0 : 5;
  form.strokeOnly('rgba(0,0,0,0.18)', 5, 'round', 'round').line([[pen.x + 4 + lift, pen.y - 4 - lift * 2 + 3], [pen.x + 15 + lift, pen.y - 17 - lift * 2 + 3]]);
  form.strokeOnly('#37332c', 4.5, 'round', 'round').line([[pen.x + 3, pen.y - 3 - lift * 2], [pen.x + 14, pen.y - 16 - lift * 2]]);
  form.strokeOnly(ink, 4.5, 'round', 'round').line([[pen.x + 1, pen.y - 1 - lift * 2], [pen.x + 4, pen.y - 5 - lift * 2]]);
  if (pen.down) form.fillOnly(ink).point([pen.x, pen.y], 2.2, 'circle');
  else form.strokeOnly(ink, 1).point([pen.x, pen.y], 3.5, 'circle');
}

/** How many strokes the back layer holds at `cost`: whole chunks while plotting, everything once finished. */
export function backCount(poster: Poster, cost: number): number {
  const plan = poster.plan;
  if (cost >= plan.total) return plan.strokes.length;
  return Math.floor(penAt(plan, cost).done / CHUNK) * CHUNK;
}

/**
 * The back layer: paper and every finished chunk. It lives in its own form (its own <g>), and an
 * SVGSpace on refresh(false) keeps a layer that drew nothing, so this is repainted only when a chunk
 * completes. A partial redraw inside one layer would replace it, which is why the layers are split.
 */
export function paintBack(form: SVGForm, lay: Layout, poster: Poster, count: number): void {
  paper(form, lay);
  for (let i = 0; i < count; i++) {
    const s = poster.plan.strokes[i]!;
    form.strokeOnly(INKS[s.ink]!.hex, chunkWidth(i), 'round', 'round').line(ptsOf(s));
  }
}

/** The live layer each frame: the unfinished chunk (under 40 strokes), the live stroke, travel dashes, title block, pen. */
export function paintLive(form: SVGForm, lay: Layout, poster: Poster, cost: number, from: number): void {
  const plan = poster.plan;
  const finished = cost >= plan.total;
  const pen = penAt(plan, cost);
  for (let i = from; i < pen.done; i++) {
    const s = plan.strokes[i]!;
    form.strokeOnly(INKS[s.ink]!.hex, chunkWidth(i), 'round', 'round').line(ptsOf(s));
  }
  const cur = plan.strokes[pen.index];
  if (!finished && cur && pen.down) {
    const f = (cost - plan.t0[pen.index]!) / Math.max(1e-6, cur.len);
    form.strokeOnly(INKS[cur.ink]!.hex, chunkWidth(pen.index), 'round', 'round').line(partial(cur, f));
  }
  if (!finished) travels(form, plan, pen);
  titleBlock(form, lay, poster, pen, finished);
  if (!finished) penHead(form, pen, INKS[cur?.ink ?? plan.strokes[plan.strokes.length - 1]?.ink ?? 0]!.hex);
}
