// Shared D3 mount: sized box, control bar, timers, card replays, teardown
import * as d3 from 'd3';
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { Cleanup, MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import { createGhost, type Ghost } from './ghost.ts';
import './stage.css';

/**
 * D3 has no chart object: every example writes its own `d3.create('svg')` (or a canvas) at
 * `stage.width` × `stage.height` and appends it to `stage.root`. This file only sizes the box,
 * runs timers, repeats card loops and stops what D3 started. Traps found while building the
 * gallery are in ./traps.md: read it before adding an example.
 */

/** Anything D3 hands back that keeps running until stopped: timers, intervals, simulations. */
export interface Stoppable {
  stop(): unknown;
}

export interface Stage {
  /** The box the example draws into: 200px tall in a card. `color` is the axis colour. */
  root: HTMLDivElement;
  /** Drawing size in px: the box width, and 200 in a card or `height` in the full view. */
  width: number;
  height: number;
  preview: boolean;
  /** Full view only: the row above the drawing for controls (null in a card). */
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
  /** A canvas at width × height, scaled for the screen's pixel ratio, appended to root. */
  canvas(): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D };
  /** A scripted pointer for cards (and demos): see ./ghost.ts. */
  ghost(): Ghost;
}

export interface StageOptions {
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
  const bar = preview ? null : controlBar(el);
  const root = document.createElement('div');
  root.className = preview ? 'd3-stage d3-stage-card' : 'd3-stage';
  if (!preview && options.width) root.style.maxWidth = `${options.width}px`;
  el.append(root);
  const height = preview ? 200 : (options.height ?? 440);
  root.style.height = `${height}px`;
  const width = Math.max(240, Math.round(root.clientWidth || (preview ? 280 : 720)));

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
    width,
    height,
    preview,
    bar,
    signal: life.signal,
    get alive() {
      return !life.disposed;
    },
    own(thing) {
      owned.push(thing);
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
      cleanups.push(fn);
    },
    canvas() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('no 2d canvas context');
      context.scale(dpr, dpr);
      root.append(canvas);
      return { canvas, context };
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
    root.replaceChildren();
  }

  try {
    await setup(stage);
  } catch (err) {
    life.dispose();
    throw err;
  }
  // A card that started no timer, loop or simulation of its own is rebuilt, which replays
  // its entering transitions.
  if (preview && timerCount === 0 && owned.length === 0 && options.replay !== false) {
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
