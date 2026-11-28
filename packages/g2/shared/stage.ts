// Shared G2 mount: sized chart box, control bar, card replays, resize and teardown
import type { Chart } from '@antv/g2';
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
  every(ms: number, fn: (i: number) => unknown): void;
  /** Calls `fn` once after `ms` unless the mount is gone by then. */
  after(ms: number, fn: () => unknown): void;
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
  const { preview, signal } = ctx;
  const bar = preview ? null : controlBar(el);
  const container = document.createElement('div');
  container.className = preview ? 'g2-stage g2-stage-card' : 'g2-stage';
  container.style.height = `${preview ? 200 : (options.height ?? 440)}px`;
  el.append(container);

  let alive = true;
  let charts: Chart[] = [];
  let cleanups: (() => void)[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  const quiet = (err: unknown): void => {
    if (alive) console.error(err);
  };
  const guard = (fn: () => unknown): void => {
    if (!alive) return;
    try {
      const out = fn();
      if (out instanceof Promise) out.catch(quiet);
    } catch (err) {
      quiet(err);
    }
  };

  const stage: Stage = {
    container,
    preview,
    bar,
    signal,
    get alive() {
      return alive;
    },
    own(chart) {
      charts.push(chart);
      return chart;
    },
    every(ms, fn) {
      let i = 0;
      timers.push(setInterval(() => guard(() => fn(++i)), ms));
    },
    after(ms, fn) {
      timers.push(setTimeout(() => guard(fn), ms));
    },
    onCleanup(fn) {
      cleanups.push(fn);
    },
  };

  // G2's autoFit listens to window resize only; the full view also resizes with its layout.
  let ro: ResizeObserver | null = null;
  if (!preview) {
    let frame = 0;
    let last = container.clientWidth;
    ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = container.clientWidth;
        if (!alive || Math.abs(w - last) < 8) return;
        last = w;
        for (const c of charts) guard(() => c.forceFit());
      });
    });
    ro.observe(container);
  }

  const teardown = (): void => {
    for (const fn of cleanups.reverse()) {
      try {
        fn();
      } catch (err) {
        console.error(err);
      }
    }
    for (const c of charts) {
      try {
        c.destroy();
      } catch (err) {
        console.error(err);
      }
    }
    charts = [];
    cleanups = [];
    container.replaceChildren();
  };

  const cleanup = (): void => {
    alive = false;
    ro?.disconnect();
    for (const t of timers) clearInterval(t);
    teardown();
    container.remove();
    bar?.remove();
  };

  try {
    await setup(stage);
  } catch (err) {
    cleanup();
    throw err;
  }
  // A card whose example started no timer of its own is rebuilt, which replays G2's enter
  // animation. Setup reads cached data, so a rebuild costs one render.
  if (preview && timers.length === 0 && options.replay !== false) {
    let busy = false;
    timers.push(
      setInterval(() => {
        if (!alive || busy) return;
        busy = true;
        teardown();
        Promise.resolve()
          .then(() => setup(stage))
          .catch(quiet)
          .finally(() => {
            busy = false;
          });
      }, options.replay ?? 5200),
    );
  }
  return cleanup;
}
