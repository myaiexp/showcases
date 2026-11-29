// Shared G2 mount: sized chart box, control bar, card replays, resize and teardown
import type { Chart } from '@antv/g2';
import { createLifecycle } from '@/stage/lifecycle.ts';
import type { Cleanup, MountContext } from '@/types.ts';
import { controlBar } from './controls.ts';
import './stage.css';

/**
 * Every example writes its own `new Chart({ container: stage.container, autoFit: true })` and
 * its whole `chart.options({...})` spec with `theme: 'classicDark'`; this file only sizes the
 * box, repeats card steps, resizes and destroys what the example made. Traps found while
 * building the gallery are in ./traps.md: read it before adding an example.
 */

export interface Stage {
  /** The chart's container: 200px tall in a card, `height` tall in the full view. */
  container: HTMLDivElement;
  preview: boolean;
  /** Full view only: the row above the chart for controls (null in a card). */
  bar: HTMLDivElement | null;
  signal: AbortSignal;
  readonly alive: boolean;
  /** Registers a chart: refitted when the full view resizes, destroyed on unmount. */
  own<C extends Chart>(chart: C): C;
  /**
   * Calls `fn` every `ms` while mounted; errors after unmount are dropped. A card that
   * registers no timer (every or after) is rebuilt every few seconds instead, so G2's own
   * enter animations play again.
   */
  every(ms: number, fn: (i: number) => unknown): () => void;
  /** Calls `fn` once after `ms` unless the mount is gone by then. */
  after(ms: number, fn: () => unknown): () => void;
  /** Runs `fn` on unmount, before owned charts are destroyed. */
  onCleanup(fn: () => void): void;
}

export interface StageOptions {
  /** Full-view height in px (default 440). Cards are always 200. */
  height?: number;
  /** Card rebuild period in ms when the example starts no timer (default 5200); false for a
   * chart that animates itself (a looping timingKeyframe). */
  replay?: number | false;
}

/** Builds the stage, runs `setup`, and returns the cleanup that undoes both. */
export async function mountChart(
  el: HTMLElement,
  ctx: MountContext,
  setup: (stage: Stage) => unknown,
  options: StageOptions = {},
): Promise<Cleanup> {
  const { preview } = ctx;
  const bar = preview ? null : controlBar(el);
  const container = document.createElement('div');
  container.className = preview ? 'g2-stage g2-stage-card' : 'g2-stage';
  container.style.height = `${preview ? 200 : (options.height ?? 440)}px`;
  el.append(container);

  let charts: Chart[] = [];
  let cleanups: (() => void)[] = [];
  let timerCount = 0;
  const life = createLifecycle({
    label: 'g2 stage',
    parent: ctx.signal,
    onError: (err, what) => console.error(`g2 stage: ${what} failed`, err),
  });
  // Registered first, so it runs last: the example's cleanups, then the charts, then the boxes.
  life.onDispose(() => {
    teardown();
    container.remove();
    bar?.remove();
  });
  // A timer body may be async: its rejection counts as a failed timer, unless unmounted by then.
  const guard = (fn: () => unknown): void => {
    const out = fn();
    if (out instanceof Promise) {
      out.catch((err: unknown) => {
        if (!life.disposed) console.error('g2 stage: timer failed', err);
      });
    }
  };

  const stage: Stage = {
    container,
    preview,
    bar,
    signal: life.signal,
    get alive() {
      return !life.disposed;
    },
    own(chart) {
      charts.push(chart);
      return chart;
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
  };

  // G2's autoFit listens to window resize only; the full view also resizes with its layout.
  if (!preview) {
    let cancelFit = (): void => {};
    let last = container.clientWidth;
    const ro = new ResizeObserver(() => {
      cancelFit();
      cancelFit = life.frame(() => {
        cancelFit();
        const w = container.clientWidth;
        if (Math.abs(w - last) < 8) return;
        last = w;
        for (const c of charts) {
          try {
            c.forceFit();
          } catch (err) {
            console.error('g2 stage: forceFit failed', err);
          }
        }
      });
    });
    ro.observe(container);
    life.onDispose(() => ro.disconnect());
  }

  function teardown(): void {
    for (const fn of cleanups.reverse()) {
      try {
        fn();
      } catch (err) {
        console.error('g2 stage: cleanup failed', err);
      }
    }
    for (const c of charts) {
      try {
        c.destroy();
      } catch (err) {
        console.error('g2 stage: chart destroy failed', err);
      }
    }
    charts = [];
    cleanups = [];
    container.replaceChildren();
  }

  try {
    await setup(stage);
  } catch (err) {
    life.dispose();
    throw err;
  }
  // A card whose example started no timer of its own is rebuilt, which replays G2's enter
  // animation. Setup reads cached data, so a rebuild costs one render.
  if (preview && timerCount === 0 && options.replay !== false) {
    let busy = false;
    life.every(options.replay ?? 5200, () => {
      if (busy) return;
      busy = true;
      teardown();
      Promise.resolve()
        .then(() => setup(stage))
        .catch((err: unknown) => {
          if (!life.disposed) console.error('g2 stage: replay failed', err);
        })
        .finally(() => {
          busy = false;
        });
    });
  }
  return life.dispose;
}
