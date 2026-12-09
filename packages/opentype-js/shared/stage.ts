// Shared opentype.js stage: a sized canvas or SVG, control bar, card timers and cleanup
//
// Every example: `const stage = createStage(el, ctx, { … })`, then
// `const font = opentype.parse(await fontFile('Roboto Black'))`, then its drawing on `stage.ctx`
// (canvas pixels, CSS-sized) or into `stage.svg`, then `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

/** Dark pane colours: glyph ink, a second ink, guides, and the pane itself. */
export const INK = '#e8e6e3';
export const ACCENT = '#ffc857';
export const GUIDE = '#5ad1ff';
export const PANE = '#12151b';
/** Light pane colours, for drawPoints/drawMetrics, which draw in black, blue and red. */
export const PAPER = '#f4f1ea';
export const PAPER_INK = '#1c1d21';

export interface StageOptions {
  /** Full-view pane height in CSS px (default 420). */
  height?: number;
  /** Full-view pane width cap in CSS px (default 760). */
  width?: number;
  /** One line under the pane in the full view, such as "Type to change the text". */
  hint?: string;
  /** A light pane (`PAPER`), for the library's own black/blue/red debug drawing. */
  paper?: boolean;
  /** Draw into an <svg> (`stage.svg`, viewBox in CSS px) instead of a canvas. */
  svg?: boolean;
}

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface Stage extends Lifecycle {
  /** The canvas (absent in svg mode: a 0×0 canvas that is not in the DOM). */
  canvas: HTMLCanvasElement;
  /** 2D context scaled for devicePixelRatio: draw in CSS px. */
  ctx: CanvasRenderingContext2D;
  /** The <svg> in svg mode, else null. */
  svg: SVGSVGElement | null;
  /** The pane box: background, and the place for overlays. */
  pane: HTMLDivElement;
  /** The outer column: pane, hint, bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Pane size in CSS px. */
  width: number;
  height: number;
  preview: boolean;
  /** Control bar under the pane, or null in a card. */
  bar: HTMLDivElement | null;
  /** Clears the canvas (the pane colour is CSS, so it stays). */
  clear(): void;
  /** Sets the line under the pane (full view only). */
  say(text: string): void;
  /** A monospace text panel under the pane in the full view (null in a card). */
  panel(): HTMLPreElement | null;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({
    label: 'opentype.js',
    parent: ctx.signal,
    onError: (err, what) => console.error(`opentype.js stage: ${what} failed`, err),
  });

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 420);
  const pane = document.createElement('div');
  pane.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;flex:none;
    border-radius:${preview ? 0 : 8}px;background:${opts.paper ? PAPER : PANE}`;
  box.append(pane);

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let svg: SVGSVGElement | null = null;
  if (opts.svg) {
    svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.style.display = 'block';
    pane.append(svg);
  } else {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.cssText = `display:block;width:${width}px;height:${height}px;touch-action:none`;
    pane.append(canvas);
  }
  const context = canvas.getContext('2d')!;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  const hint = document.createElement('div');
  hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:680px';
  if (!preview && opts.hint) hint.textContent = opts.hint;
  if (!preview) box.append(hint);

  let bar: HTMLDivElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    box.append(bar);
  }

  // Registered first, so it runs last: the example's own cleanups, then the DOM goes.
  life.onDispose(() => box.remove());
  const signal = life.signal;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    canvas,
    ctx: context,
    svg,
    pane,
    box,
    width,
    height,
    preview,
    bar,
    clear() {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
    },
    say(text) {
      if (!preview) hint.textContent = text;
    },
    panel() {
      if (preview) return null;
      const pre = document.createElement('pre');
      pre.style.cssText = `width:${width}px;max-height:220px;overflow:auto;margin:0;padding:10px 12px;
        font:12px/1.5 var(--font-mono, monospace);background:var(--bg-surface);color:var(--fg-2);
        border-radius:8px;white-space:pre-wrap;word-break:break-all`;
      box.append(pre);
      return pre;
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };
}
