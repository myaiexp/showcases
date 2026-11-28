// Shared Paper.js stage: sized canvas, scene fit, controls, card timers, cleanup
//
// Every example: `const stage = createStage(el, ctx, { scene: [w, h] })`, then its own
// `const scope = new paper.PaperScope(); scope.setup(stage.canvas); stage.own(scope);`, then the
// drawing in scene units, then `return stage.dispose`. Traps are in shared/traps.md; read them first.
import paper from 'paper';
import type { MountContext } from '@/types.ts';
import { createGhost, type Ghost } from './ghost.ts';

/** The pane background: CSS only, so it never appears in exportSVG/exportJSON/rasterize. */
export const INK = '#12151b';

export interface StageOptions {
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
  width: number;
  height: number;
  /** The scene size from the options, or the canvas size. */
  scene: readonly [number, number];
  preview: boolean;
  /** Control bar under the canvas, or null in a card. */
  bar: HTMLElement | null;
  /** The outer column: canvas, hint, bar. Append extra full-view panels here. */
  box: HTMLDivElement;
  /** Call on a set-up scope: fits the scene, makes it active, removes it on dispose. */
  own(scope: paper.PaperScope): paper.PaperScope;
  /** A fake pointer for a card, driving `view` through View#dispatchMouseEvent. */
  ghost(view: paper.View): Ghost;
  /** Runs `fn` with the stage's scope active (DOM callbacks, promises). */
  run<T>(fn: () => T): T;
  /** Calls `fn` every `ms` with the scope active, until dispose. */
  every(ms: number, fn: () => void): void;
  /** Calls `fn` once after `ms` with the scope active, unless disposed first. */
  after(ms: number, fn: () => void): void;
  /** Resolves after `ms` (never rejects; check `stage.disposed` after awaiting). */
  wait(ms: number): Promise<void>;
  /** Runs an async card script again and again until dispose, `gap` ms apart. */
  repeat(script: () => Promise<unknown>, gap?: number): void;
  onDispose(fn: () => void): void;
  readonly disposed: boolean;
  dispose(): void;
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  el.append(box);

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 440);
  const frame = document.createElement('div');
  frame.style.cssText = `position:relative;width:${width}px;height:${height}px;overflow:hidden;
    border-radius:${preview ? 0 : 8}px;background:${opts.background ?? INK};flex:none`;
  const canvas = document.createElement('canvas');
  // Paper reads the CSS size first, then these attributes, and sets the pixel ratio itself.
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = `display:block;width:${width}px;height:${height}px;touch-action:none`;
  frame.append(canvas);
  box.append(frame);

  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:680px';
    hint.textContent = opts.hint;
    box.append(hint);
  }
  let bar: HTMLElement | null = null;
  if (!preview) {
    bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    box.append(bar);
  }

  const timers = new Set<number>();
  const disposers: (() => void)[] = [];
  const scopes: paper.PaperScope[] = [];
  let disposed = false;
  const activate = (): void => scopes[0]?.activate();

  const stage: Stage = {
    canvas,
    frame,
    width,
    height,
    scene: opts.scene ?? [width, height],
    preview,
    bar,
    box,
    get disposed() {
      return disposed;
    },
    own(scope) {
      if (disposed) {
        queueMicrotask(() => freeScope(scope));
        return scope;
      }
      scopes.push(scope);
      const view = scope.view;
      if (opts.scene && view) {
        const [sw, sh] = opts.scene;
        view.zoom = Math.min(width / sw, height / sh);
        view.center = new paper.Point(sw / 2, sh / 2);
      }
      scope.activate();
      return scope;
    },
    ghost(view) {
      return createGhost(view, frame, () => !disposed, stage.onDispose);
    },
    run(fn) {
      activate();
      return fn();
    },
    every(ms, fn) {
      if (disposed) return;
      timers.add(window.setInterval(() => {
        activate();
        fn();
      }, ms));
    },
    after(ms, fn) {
      if (disposed) return;
      const id = window.setTimeout(() => {
        timers.delete(id);
        activate();
        fn();
      }, ms);
      timers.add(id);
    },
    wait(ms) {
      return new Promise((resolve) => stage.after(ms, resolve));
    },
    repeat(script, gap = 600) {
      const run = async (): Promise<void> => {
        while (!disposed) {
          try {
            activate();
            await script();
          } catch (err) {
            if (!disposed) console.error('paper card script failed', err);
            return;
          }
          await stage.wait(gap);
        }
      };
      void run();
    },
    onDispose(fn) {
      if (disposed) fn();
      else disposers.push(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const t of timers) {
        clearInterval(t);
        clearTimeout(t);
      }
      for (const fn of disposers.splice(0)) {
        try {
          fn();
        } catch (err) {
          console.error('paper stage cleanup failed', err);
        }
      }
      for (const scope of scopes.splice(0)) freeScope(scope);
      box.remove();
    },
  };
  ctx.signal.addEventListener('abort', () => stage.dispose(), { once: true });
  return stage;
}

/** Stops a scope's frames and tools, removes its views' DOM listeners, then its projects. */
function freeScope(scope: paper.PaperScope): void {
  try {
    for (const project of [...scope.projects]) project.view?.remove();
    scope.remove();
  } catch (err) {
    console.error('paper scope cleanup failed', err);
  }
}
