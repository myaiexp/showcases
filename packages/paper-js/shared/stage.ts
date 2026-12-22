// Shared Paper.js stage: sized canvas, scene fit, controls, card timers, cleanup
//
// Every example: `const stage = createStage(el, ctx, { scene: [w, h] })`, then its own
// `const scope = new paper.PaperScope(); scope.setup(stage.canvas); stage.own(scope);`, then the
// drawing in scene units, then `return stage.dispose`. Showcases pass `fill: true` (the canvas fills
// the mount element and follows its resizes; see shared/fill.ts). Traps are in shared/traps.md; read them first.
import paper from 'paper';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createLifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import type { MountContext } from '@/types.ts';
import { createFillFrame } from './fill.ts';
import { fitScene } from './fit.ts';
import { createGhost, type Ghost } from './ghost.ts';

/** The pane background: CSS only, so it never appears in exportSVG/exportJSON/rasterize. */
export const INK = '#12151b';

export interface StageOptions {
  /**
   * Showcases: the canvas fills the mount element (card or full view) and follows its resizes,
   * with no hint and no bar (`bar` is null; draw controls as HTML in `frame`). `height` and
   * `width` are ignored, and `scene` becomes the least area shown: the canvas's extra width or
   * height stays visible around it. Lay out in `onResize`.
   */
  fill?: boolean;
  /** Scene size the example draws in; `own()` fits it into the canvas with view.zoom/center. */
  scene?: readonly [number, number];
  /** Full-view canvas height in CSS px (default 440). */
  height?: number;
  /** Full-view canvas width cap in CSS px (default 760). */
  width?: number;
  /** One line under the canvas in the full view, such as "Drag a point". */
  hint?: string;
  /** Pane background (default `INK`). */
  background?: string;
}

export interface Stage {
  /** The <canvas> to hand to `scope.setup()`; it is in the DOM and sized. */
  canvas: HTMLCanvasElement;
  /** The box around the canvas: background, and the place for overlays. */
  frame: HTMLDivElement;
  /** Canvas size in CSS px; follows resizes in fill mode. */
  readonly width: number;
  readonly height: number;
  /** The scene size from the options, or the canvas size at creation. */
  scene: readonly [number, number];
  preview: boolean;
  /** Control bar under the canvas, or null in a card. */
  bar: HTMLElement | null;
  /** The outer column: canvas, hint, bar. Append extra full-view panels here. The frame in fill mode. */
  box: HTMLDivElement;
  /**
   * Fill mode: calls `fn` with the scope active after each resize (scene refitted already), and
   * once right away if a scope is owned, so register it after `own()` and lay out in it.
   */
  onResize(fn: (size: { width: number; height: number }) => void): void;
  /** Call on a set-up scope: fits the scene, makes it active, removes it on dispose. */
  own(scope: paper.PaperScope): paper.PaperScope;
  /** A fake pointer for a card, driving `view` through View#dispatchMouseEvent. */
  ghost(view: paper.View): Ghost;
  /** Runs `fn` with the stage's scope active (DOM callbacks, promises). */
  run<T>(fn: () => T): T;
  /** Calls `fn` every `ms` with the scope active, until dispose. */
  every(ms: number, fn: () => void): () => void;
  /** Calls `fn` once after `ms` with the scope active, unless disposed first. */
  after(ms: number, fn: () => void): () => void;
  /** Resolves after `ms` with the scope active; rejects STOPPED on dispose, so await it inside `repeat`. */
  wait(ms: number): Promise<void>;
  /** Runs an async card script again and again until dispose, `gap` ms apart. */
  repeat(script: () => Promise<unknown>, gap?: number): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const fill = opts.fill ? createFillFrame(el, opts.background ?? INK) : null;
  let frame: HTMLDivElement;
  let width: number;
  let height: number;
  if (fill) {
    ({ frame, width, height } = fill);
  } else {
    ({ root: frame, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 440 }));
    frame.style.background = opts.background ?? INK;
  }
  const canvas = document.createElement('canvas');
  // Paper reads the CSS size first, then these attributes, and sets the pixel ratio itself.
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = `display:block;width:${width}px;height:${height}px;touch-action:none`;
  frame.append(canvas);

  // A showcase has no hint and no bar.
  const chrome = fill ? null : createChrome(el, frame, { preview, hint: opts.hint });
  const box = chrome?.box ?? frame;
  const bar = chrome?.bar ?? null;

  // The live scopes, oldest first: activated and resized. `owned` below frees them.
  const scopes: paper.PaperScope[] = [];
  const life = createLifecycle({
    label: 'paper',
    parent: ctx.signal,
    onError: (err, what) =>
      console.error(what === 'script' ? 'paper card script failed' : 'paper stage cleanup failed', err),
  });
  // Registered first, so it runs last: the example's own cleanups, then the scopes, then the box.
  const owned = createOwnership<paper.PaperScope>(life, freeScope, () => {
    fill?.release();
    scopes.length = 0;
    box.remove();
  });
  const activate = (): void => scopes[0]?.activate();

  /** Fits the scene into the view's current size; keeps the last fit while the size is 0. */
  const fit = (view: paper.View | null): void => {
    const f = opts.scene && view ? fitScene([width, height], opts.scene) : null;
    if (!f || !view) return;
    view.zoom = f.zoom;
    view.center = new paper.Point(f.center[0], f.center[1]);
  };

  const resizers: ((size: { width: number; height: number }) => void)[] = [];
  const callResizer = (fn: (size: { width: number; height: number }) => void): void => {
    activate();
    try {
      fn({ width, height });
    } catch (err) {
      console.error('paper stage resize listener failed', err);
    }
  };
  fill?.observe((w, h) => {
    if (life.disposed) return;
    width = w;
    height = h;
    for (const scope of scopes) {
      // Setting viewSize resizes the canvas (attributes for the pixel ratio, and its CSS size).
      if (scope.view) scope.view.viewSize = new paper.Size(w, h);
      fit(scope.view);
    }
    for (const fn of resizers) callResizer(fn);
  });

  const stage: Stage = {
    canvas,
    frame,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    scene: opts.scene ?? [width, height],
    preview,
    bar,
    box,
    get disposed() {
      return life.disposed;
    },
    own(scope) {
      owned.own(scope);
      if (life.disposed) return scope;
      scopes.push(scope);
      fit(scope.view);
      scope.activate();
      return scope;
    },
    onResize(fn) {
      if (life.disposed) return;
      resizers.push(fn);
      if (scopes.length > 0) callResizer(fn);
    },
    ghost(view) {
      return createGhost(view, frame, () => !life.disposed, stage.onDispose);
    },
    run(fn) {
      activate();
      return fn();
    },
    // Timers and awaits lose the active scope, so each one activates it before the example's code.
    every: (ms, fn) =>
      life.every(ms, () => {
        activate();
        fn();
      }),
    after: (ms, fn) =>
      life.after(ms, () => {
        activate();
        fn();
      }),
    async wait(ms) {
      await life.wait(ms);
      activate();
    },
    repeat(script, gap = 600) {
      life.play(async () => {
        while (!life.disposed) {
          activate();
          await script();
          await stage.wait(gap);
        }
      });
    },
    onDispose: life.onDispose,
    dispose: life.dispose,
  };
  return stage;
}

/** Stops a scope's frames and tools, removes its views' DOM listeners, then its projects. */
function freeScope(scope: paper.PaperScope): void {
  for (const project of [...scope.projects]) project.view?.remove();
  scope.remove();
}
