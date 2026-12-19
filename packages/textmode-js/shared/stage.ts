// Shared textmode.js stage: sized pane, sketch cleanup, scripted mouse for cards, controls
//
// Every example: `const stage = createStage(el, ctx)`, then
// `const t = stage.own(textmode.create({ ...stage.size, fontSize: 16 }))`, its own setup/draw
// code, and `return stage.dispose`. Showcases pass `fill: true` (shared/fill-stage.ts).
// Read shared/traps.md first, and add every trap you find to it.
import type { Textmodifier } from 'textmode.js';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import { runGhost, type GhostOptions } from './ghost.ts';
import { onPointer, type PointerHandlers } from './pointer.ts';
import { createFillStage } from './fill-stage.ts';

export { STOPPED } from '@/stage/lifecycle.ts';
export type { GhostOptions, GhostPath } from './ghost.ts';
export type { PointerHandlers, PointerPoint } from './pointer.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view canvas height in CSS px (default 440). */
  height?: number;
  /** Full-view canvas width cap in CSS px (default 720). */
  width?: number;
  /** One line under the pane in the full view, such as "Move the mouse over the grid". */
  hint?: string;
  /**
   * Showcases: the root fills the mount element (card or full view) and follows its resizes, with
   * no caption, hint or bar; owned sketches are resized with it (see shared/fill-stage.ts).
   */
  fill?: boolean;
}

/** What `textmode.create()` needs to fill the pane: spread it into the options. */
export interface StageSize {
  width: number;
  height: number;
  /** 1 in cards (cheap under software WebGL), the screen's ratio (≤ 2) in the full view. */
  pixelDensity: number;
  /** 30 in cards, 60 in the full view. */
  frameRate: number;
}

export interface Stage extends Lifecycle {
  /** The pane the canvas sits in (in fill mode, focusable in the full view: key listeners go here). */
  root: HTMLDivElement;
  /** Control bar under the pane, or null in a card and in fill mode. */
  bar: HTMLDivElement | null;
  preview: boolean;
  size: StageSize;
  /** Moves the sketch's canvas into the pane and destroys the sketch on cleanup. Returns it. */
  own<T extends Textmodifier>(t: T): T;
  /**
   * Cards only (no-op in the full view, where the real mouse works): moves a scripted mouse over
   * the sketch's canvas, so mouse-driven examples stay alive with no pointer.
   */
  ghost(t: Textmodifier, opts?: GhostOptions): void;
  /** Mouse and touch as one press/move/release stream in grid coordinates (shared/pointer.ts). */
  pointer(t: Textmodifier, handlers: PointerHandlers, opts?: { hover?: boolean }): void;
  /**
   * A `fontSize` that draws glyphs `cssPx` CSS pixels tall. textmode 0.19 sizes the grid from the
   * backing store, so at pixelDensity 2 a bare `fontSize: 16` draws 8px cells (traps.md).
   */
  fontSize(cssPx: number): number;
  /** Runs after owned sketches were resized to a new stage size (fill mode only). */
  onResize(fn: (width: number, height: number) => void): void;
  /** Sets the plain-English line under the pane (a small overlay line in cards). */
  say(text: string): void;
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'textmode.js', parent: ctx.signal });
  if (opts.fill) return createFillStage(el, ctx, life);

  const avail = el.clientWidth || (preview ? 280 : 720);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 720));
  const height = preview ? 200 : (opts.height ?? 440);
  const size: StageSize = {
    width,
    height,
    pixelDensity: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frameRate: preview ? 30 : 60,
  };

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    background:#000;border-radius:${preview ? 0 : 8}px`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#d8dee9;pointer-events:none;text-shadow:0 0 3px #000,0 0 3px #000'
    : 'font:12px/1.4 ui-monospace,monospace;color:var(--fg-2);text-align:center;max-width:720px;min-height:1.4em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:720px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    wrap.append(bar);
  }
  el.append(wrap);

  // Registered first, so it runs last: sketches are destroyed after every other cleanup, which
  // stops their loops and loses their WebGL contexts (browsers cap live contexts at ~16).
  const sketches: Textmodifier[] = [];
  life.onDispose(() => {
    for (const t of sketches.splice(0).reverse()) {
      try {
        t.destroy();
      } catch (err) {
        console.error('textmode.js: destroy failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar,
    preview,
    size,
    own(t) {
      const canvas = t.canvas;
      canvas.style.display = 'block';
      root.insertBefore(canvas, preview ? caption : null);
      if (life.disposed) t.destroy();
      else sketches.push(t);
      return t;
    },
    ghost(t, o) {
      if (preview) runGhost(life, root, t, o);
    },
    pointer: onPointer,
    fontSize: (px) => Math.round(px * size.pixelDensity),
    onResize() {},
    say(text) {
      caption.textContent = text;
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
  };
}
