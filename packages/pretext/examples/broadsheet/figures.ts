// The two draggable figures (engraved disc, pull quote) and the pointer drag that moves them
import {
  layoutWithLines,
  measureLineStats,
  measureNaturalWidth,
  prepareWithSegments,
} from '@chenglou/pretext';
import type { Obstacle } from './flow.ts';
import { moonSvg } from './art.ts';

export type Bounds = { left: number; top: number; right: number; bottom: number };

/** A figure placed by fractions (u, v) of the free range, so it keeps its place when the page resizes. */
export class Figure {
  x = 0;
  y = 0;
  w = 0;
  h = 0;
  readonly el: HTMLElement;
  u: number;
  v: number;
  constructor(el: HTMLElement, u: number, v: number) {
    this.el = el;
    this.u = u;
    this.v = v;
    el.style.touchAction = 'none';
  }

  /** Puts the figure at its (u, v) inside `b`. */
  place(b: Bounds): void {
    this.x = b.left + this.u * Math.max(0, b.right - b.left - this.w);
    this.y = b.top + this.v * Math.max(0, b.bottom - b.top - this.h);
    this.paint();
  }

  /** Moves the top-left corner to (x, y), kept inside `b`, and records the fractions. */
  moveTo(x: number, y: number, b: Bounds): void {
    const rx = Math.max(0, b.right - b.left - this.w);
    const ry = Math.max(0, b.bottom - b.top - this.h);
    this.x = Math.min(b.left + rx, Math.max(b.left, x));
    this.y = Math.min(b.top + ry, Math.max(b.top, y));
    this.u = rx ? (this.x - b.left) / rx : 0;
    this.v = ry ? (this.y - b.top) / ry : 0;
    this.paint();
  }

  private paint(): void {
    const s = this.el.style;
    s.width = `${this.w}px`;
    s.height = `${this.h}px`;
    s.transform = `translate(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px)`;
  }
}

export type Disc = Figure & { r: number; obstacles(): Obstacle[] };

/** The engraving with its caption underneath; the caption's natural width can widen the figure. */
export function createDisc(
  parent: HTMLElement,
  r: number,
  caption: string,
  captionFont: string,
  u: number,
  v: number,
): Disc {
  const el = document.createElement('div');
  el.className = 'bs-fig bs-disc';
  const art = document.createElement('div');
  art.className = 'bs-art';
  art.innerHTML = moonSvg();
  art.style.width = art.style.height = `${2 * r}px`;
  const cap = document.createElement('div');
  cap.className = 'bs-caption';
  cap.textContent = caption;
  cap.style.font = captionFont;
  el.append(art, cap);
  parent.append(el);
  const natural = measureNaturalWidth(prepareWithSegments(caption, captionFont));
  const fig = new Figure(el, u, v) as Disc;
  fig.r = r;
  fig.w = Math.max(2 * r, Math.ceil(natural) + 2);
  const capH = 20;
  fig.h = 2 * r + capH;
  art.style.marginLeft = `${(fig.w - 2 * r) / 2}px`;
  fig.obstacles = () => [
    { kind: 'circle', cx: fig.x + fig.w / 2, cy: fig.y + r, r },
    { kind: 'rect', x: fig.x, y: fig.y + 2 * r, w: fig.w, h: capH },
  ];
  return fig;
}

export type Quote = Figure & { obstacles(): Obstacle[] };

/** The attribution's tracking and line height, matching `.bs-qwho` in style.css. */
const WHO_TRACKING = 1.4;
const WHO_LH = 14;

/** The boxed pull quote: shrink-wrapped to its longest line, set a line at a time. */
export function createQuote(
  parent: HTMLElement,
  text: string,
  who: string,
  font: string,
  whoFont: string,
  lineHeight: number,
  maxInner: number,
  u: number,
  v: number,
): Quote {
  const el = document.createElement('figure');
  el.className = 'bs-fig bs-quote';
  const prepared = prepareWithSegments(text, font);
  // The attribution is set in capitals with 1.4px tracking (the same value as its CSS), and it can
  // be the widest line: the box shrink-wraps to whichever is wider, and it wraps when even that won't fit.
  const whoPrepared = prepareWithSegments(who, whoFont, { letterSpacing: WHO_TRACKING });
  const stats = measureLineStats(prepared, maxInner);
  const whoW = Math.ceil(measureNaturalWidth(whoPrepared)) + 1;
  const inner = Math.min(maxInner, Math.max(Math.ceil(stats.maxLineWidth) + 1, whoW));
  const { lines } = layoutWithLines(prepared, inner, lineHeight);
  const whoLines = layoutWithLines(whoPrepared, inner, WHO_LH).lines;
  const padX = 14;
  const padY = 12;
  lines.forEach((ln, i) => {
    const s = document.createElement('span');
    s.className = 'bs-qline';
    s.style.font = font;
    s.style.left = `${padX}px`;
    s.style.top = `${padY + i * lineHeight}px`;
    s.textContent = ln.text.replace(/\u00AD/g, '');
    el.append(s);
  });
  const attr = document.createElement('span');
  attr.className = 'bs-qwho';
  attr.style.font = whoFont;
  attr.style.left = `${padX}px`;
  attr.style.top = `${padY + lines.length * lineHeight + 4}px`;
  attr.style.width = `${inner}px`;
  attr.style.whiteSpace = 'pre-line';
  attr.textContent = whoLines.map((l) => l.text).join('\n');
  el.append(attr);
  parent.append(el);
  const fig = new Figure(el, u, v) as Quote;
  fig.w = inner + 2 * padX;
  fig.h = padY * 2 + lines.length * lineHeight + 4 + whoLines.length * WHO_LH + 8; // + the 4px rules above and below
  fig.obstacles = () => [{ kind: 'rect', x: fig.x, y: fig.y, w: fig.w, h: fig.h }];
  return fig;
}

/** Makes `fig` draggable inside `getBounds()`; `onMove` runs on every pointermove. Returns the remover. */
export function attachDrag(
  fig: Figure,
  root: HTMLElement,
  getBounds: () => Bounds,
  onMove: () => void,
): () => void {
  const el = fig.el;
  let grab: { dx: number; dy: number; id: number } | null = null;
  const down = (e: PointerEvent): void => {
    const r = root.getBoundingClientRect();
    grab = { dx: e.clientX - r.left - fig.x, dy: e.clientY - r.top - fig.y, id: e.pointerId };
    el.setPointerCapture(e.pointerId);
    el.classList.add('bs-held');
    e.preventDefault();
  };
  const move = (e: PointerEvent): void => {
    if (!grab || e.pointerId !== grab.id) return;
    const r = root.getBoundingClientRect();
    fig.moveTo(e.clientX - r.left - grab.dx, e.clientY - r.top - grab.dy, getBounds());
    onMove();
  };
  const up = (e: PointerEvent): void => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    el.classList.remove('bs-held');
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };
  const key = (e: KeyboardEvent): void => {
    const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (!d) return;
    e.preventDefault();
    fig.moveTo(fig.x + d[0]!, fig.y + d[1]!, getBounds());
    onMove();
  };
  el.tabIndex = 0;
  el.addEventListener('keydown', key);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.removeEventListener('keydown', key);
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}
