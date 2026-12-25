// Shared D3 mount: sized box, control bar, timers, card replays, teardown
// By name, or the production build drops it and selections have no .transition() (d3 declares no side effects).
import 'd3-transition';
import * as d3 from 'd3';
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { Cleanup, MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import { createFillFrame } from '@/stage/fill.ts';
import { createGhost, type Ghost } from './ghost.ts';
import './stage.css';

/**
 * D3 has no chart object: every example writes its own `d3.create('svg')` (or a canvas) at
 * `stage.width` × `stage.height` and appends it to `stage.root`. This file only sizes the box,
 * runs timers, repeats card loops and stops what D3 started. Traps found while building the
 * gallery are in ./traps.md: read it before adding an example. Showcases pass `fill: true`: the
 * root fills the whole mount element and follows its resizes (see src/stage/fill.ts).
 */

/** Anything D3 hands back that keeps running until stopped: timers, intervals, simulations. */
export interface Stoppable {
  stop(): unknown;
}

export interface Stage {
  /** The box the example draws into: 200px tall in a card. `color` is the axis colour. */
  root: HTMLDivElement;
  /** Drawing size in px: the box width, and 200 in a card or `height` in the full view. In fill
   * mode, the mount element's size, following resizes. */
  readonly width: number;
  readonly height: number;
  preview: boolean;
  /** Full view only: the row above the drawing for controls (null in a card and in fill mode). */
  bar: HTMLDivElement | null;
  signal: AbortSignal;
  readonly alive: boolean;
  /** Stops `thing` on unmount (a d3.timer, d3.interval or force simulation). Returns it. */
  own<T extends Stoppable>(thing: T): T;
  /** Calls `fn` every `ms` while mounted (i counts from 1); errors after unmount are dropped. Returns a cancel. */
  every(ms: number, fn: (i: number) => unknown): () => void;
  /** Calls `fn` once after `ms` unless the mount is gone by then. */
  after(ms: number, fn: () => unknown): () => void;
  /** Runs `fn` on unmount, before D3's transitions and timers are stopped. */
  onCleanup(fn: () => void): void;
  /** A canvas at width × height, scaled for the screen's pixel ratio, appended to root. In fill
   * mode the stage resizes it (which clears it) before the `onResize` functions run. */
  canvas(): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D };
  /** Fill mode: calls `fn(width, height)` after each change of the mount element's size. */
  onResize(fn: (width: number, height: number) => void): void;
  /** A scripted pointer for cards (and demos): see ./ghost.ts. */
  ghost(): Ghost;
}

export interface StageOptions {
  /**
   * Showcases: the root fills the mount element (card or full view, absolutely positioned inside
   * it) and follows its resizes. No control bar, no card replay; lay out in `onResize`.
   * `height` and `width` are ignored.
   */
  fill?: boolean;
  /** Full-view height in px (default 440). Cards are always 200. */
  height?: number;
  /** Full-view width cap in px (default: the whole box, at most 960). */
  width?: number;
  /** Card rebuild period in ms when the example starts no timer of its own (default 6000);
   * false for a card that is alive without one. */
  replay?: number | false;
}

/**
 * Interrupts every transition under `root`, named ones included. `selection.interrupt(name)`
 * stops one name at a time, so the names come from each node's schedule list, which
 * d3-transition keeps on the node as `__transition` (id → { name, … }).
 */
function interruptAll(root: Element): void {
  for (const node of [root, ...root.querySelectorAll('*')]) {
    const schedules = (node as Element & { __transition?: Record<string, { name: string | null }> }).__transition;
    if (!schedules) continue;
    const names = new Set(Object.values(schedules).map((s) => s.name));
    for (const name of names) d3.select(node).interrupt(name ?? undefined);
  }
}

/** Builds the stage, runs `setup`, and returns the cleanup that undoes both. */
export async function createStage(
  el: HTMLElement,
  ctx: MountContext,
  setup: (stage: Stage) => unknown,
  options: StageOptions = {},
): Promise<Cleanup> {
  const { preview } = ctx;
  const fillMode = options.fill === true;
  const bar = preview || fillMode ? null : controlBar(el);
  const root = document.createElement('div');
  root.className = fillMode ? 'd3-stage d3-stage-fill' : preview ? 'd3-stage d3-stage-card' : 'd3-stage';
  const fill = fillMode ? createFillFrame(el, root) : null;
  if (!fill && !preview && options.width) root.style.maxWidth = `${options.width}px`;
  el.append(root);
  let width: number;
  let height: number;
  if (fill) {
    ({ width, height } = fill);
  } else {
    height = preview ? 200 : (options.height ?? 440);
    root.style.height = `${height}px`;
    width = Math.max(240, Math.round(root.clientWidth || (preview ? 280 : 720)));
  }
  let canvases: { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D }[] = [];
  let resizers: ((w: number, h: number) => void)[] = [];
  const sizeCanvas = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): void => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  let owned: Stoppable[] = [];
  let cleanups: (() => void)[] = [];
  let ghosts: Ghost[] = [];
  let timerCount = 0;
  const life = createLifecycle({
    label: 'd3 stage',
    parent: ctx.signal,
    onError: (err, what) => console.error(`d3 stage: ${what} failed`, err),
  });
  // Registered first, so it runs last: the example's cleanups, ghosts, owned things and
  // transitions, then the boxes.
  life.onDispose(() => {
    teardown();
    fill?.release();
    root.remove();
    bar?.remove();
  });
  // A timer body may be async: its rejection counts as a failed timer, unless unmounted by then.
  const guard = (fn: () => unknown): void => {
    const out = fn();
    if (out instanceof Promise) {
      out.catch((err: unknown) => {
        if (!life.disposed) console.error('d3 stage: timer failed', err);
      });
    }
  };

  const stage: Stage = {
    root,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    preview,
    bar,
    signal: life.signal,
    get alive() {
      return !life.disposed;
    },
    own(thing) {
      // An async setup can resume after unmount (an awaited data load): stop at once what it starts then.
      if (life.disposed) thing.stop();
      else owned.push(thing);
      return thing;
    },
    every(ms, fn) {
      timerCount++;
      return life.every(ms, (i) => guard(() => fn(i + 1)));
    },
    after(ms, fn) {
      timerCount++;
      return life.after(ms, () => guard(fn));
    },
    onCleanup(fn) {
      if (life.disposed) fn();
      else cleanups.push(fn);
    },
    canvas() {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) throw new Error('no 2d canvas context');
      sizeCanvas(canvas, context);
      root.append(canvas);
      canvases.push({ canvas, context });
      return { canvas, context };
    },
    onResize(fn) {
      resizers.push(fn);
    },
    ghost() {
      const g = createGhost(root, () => !life.disposed);
      ghosts.push(g);
      return g;
    },
  };

  function teardown(): void {
    for (const fn of cleanups.reverse()) {
      try {
        fn();
      } catch (err) {
        console.error('d3 stage: cleanup failed', err);
      }
    }
    for (const g of ghosts) g.dispose();
    for (const t of owned) {
      try {
        t.stop();
      } catch (err) {
        console.error('d3 stage: stop failed', err);
      }
    }
    interruptAll(root);
    owned = [];
    cleanups = [];
    ghosts = [];
    canvases = [];
    resizers = [];
    root.replaceChildren();
  }

  try {
    await setup(stage);
  } catch (err) {
    life.dispose();
    throw err;
  }
  fill?.observe((w, h) => {
    if (life.disposed) return;
    width = w;
    height = h;
    for (const c of canvases) sizeCanvas(c.canvas, c.context);
    for (const fn of resizers) {
      try {
        fn(w, h);
      } catch (err) {
        console.error('d3 stage: resize failed', err);
      }
    }
  });
  // A card that started no timer, loop or simulation of its own is rebuilt, which replays
  // its entering transitions.
  if (preview && !fill && timerCount === 0 && owned.length === 0 && options.replay !== false) {
    let busy = false;
    life.every(options.replay ?? 6000, () => {
      if (busy) return;
      busy = true;
      teardown();
      Promise.resolve()
        .then(() => setup(stage))
        .catch((err: unknown) => {
          if (!life.disposed) console.error('d3 stage: replay failed', err);
        })
        .finally(() => {
          busy = false;
        });
    });
  }
  return life.dispose;
}
