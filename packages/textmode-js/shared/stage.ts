// Shared textmode.js stage: sized pane, sketch cleanup, scripted mouse for cards, controls
//
// Every example: `const stage = createStage(el, ctx)`, then
// `const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(16) }))`, its own setup/draw
// code, and `return stage.dispose`. Showcases pass `fill: true` (shared/fill-stage.ts).
// Read shared/traps.md first, and add every trap you find to it.
import type { Textmodifier } from 'textmode.js';
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';
import { runGhost, type GhostOptions } from './ghost.ts';
import { onPointer, type PointerHandlers } from './pointer.ts';
import { createFillStage } from './fill-stage.ts';

export { STOPPED } from '@/stage/lifecycle.ts';
export type { GhostOptions, GhostPath } from './ghost.ts';
export type { PointerHandlers, PointerPoint } from './pointer.ts';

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

export interface Stage extends Lifecycle, BoundControls {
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
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'textmode.js', parent: ctx.signal });
  if (opts.fill) return createFillStage(el, ctx, life);

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 720, height: opts.height ?? 440 });
  root.style.background = '#000';
  const size: StageSize = {
    width,
    height,
    pixelDensity: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frameRate: preview ? 30 : 60,
  };

  const { box, bar, caption, say } = createChrome(el, root, {
    preview,
    caption: 'readout',
    hint: opts.hint,
    maxWidth: 720,
  });

  // Destroying a sketch stops its loop and loses its WebGL context (browsers cap live contexts at ~16).
  const sketches = createOwnership<Textmodifier>(
    life,
    (t) => t.destroy(),
    () => box.remove(),
  );

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    bar,
    preview,
    size,
    own(t) {
      const canvas = t.canvas;
      canvas.style.display = 'block';
      root.insertBefore(canvas, preview ? caption : null);
      sketches.own(t);
      return t;
    },
    ghost(t, o) {
      if (preview) runGhost(life, root, t, o);
    },
    pointer: onPointer,
    fontSize: (px) => Math.round(px * size.pixelDensity),
    onResize() {},
    say,
  };
}
