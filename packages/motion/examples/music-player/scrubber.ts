// Scrubber: a head dragged along a rail (axis x, constraints), time labels from a mapValue, and the clock it seeks
import { drag, mapValue, motionValue, styleEffect, type MotionValue, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Clock } from './clock.ts';
import { clamp, fmtTime, headX, timeAt } from './logic.ts';

export interface Scrubber {
  el: HTMLElement;
  /** A new track of `seconds` is loaded: the labels and the rail's scale follow. */
  setDuration(seconds: number): void;
  /** Slides the head to `fraction` of the rail on a spring, then seeks the clock there. */
  seekTo(fraction: number): void;
  measure(): void;
  destroy(): void;
}

interface Deps {
  live: Live;
  clock: Clock;
  scope: ReturnType<typeof scopeMotion>;
  signal: AbortSignal;
  preview: boolean;
}

const SLIDE = { type: 'spring', visualDuration: 0.35, bounce: 0.15 } as const;

export function createScrubber({ live, clock, scope, signal, preview }: Deps): Scrubber {
  const el = document.createElement('div');
  el.className = 'mp-scrub';
  el.innerHTML = `<div class="mp-rail"><div class="mp-fill"></div><div class="mp-head"${preview ? '' : ' aria-hidden="true"'}></div></div>
    <div class="mp-times"><span class="mp-t-el">0:00</span><span class="mp-t-left">-0:00</span></div>`;
  const q = (s: string): HTMLElement => el.querySelector<HTMLElement>(s)!;
  const [rail, fillEl, head, elapsedEl, leftEl] = ['.mp-rail', '.mp-fill', '.mp-head', '.mp-t-el', '.mp-t-left'].map(q) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];

  const hx = motionValue(0);
  let railW = 0;
  let headW = 0;
  let travel = 0;
  let length = clock.duration();
  let scrubbing = false;
  let lastSecond = -1;
  let fill: MotionValue<number> | undefined;
  let seconds: MotionValue<number> | undefined;
  let stopFill: VoidFunction | undefined;
  let offSeconds: VoidFunction | undefined;
  let stopDrag: VoidFunction | undefined;

  const show = (t: number): void => {
    const s = Math.floor(t);
    if (s === lastSecond) return;
    lastSecond = s;
    elapsedEl.textContent = fmtTime(t);
    leftEl.textContent = `-${fmtTime(Math.ceil(length - t))}`;
  };

  // The head's x is the one value; the fill and the elapsed time are mapValues of it, so they
  // follow the clock and a drag alike. Their ranges depend on the rail and the track: rebuild them.
  const rebind = (): void => {
    stopFill?.();
    offSeconds?.();
    fill?.destroy();
    seconds?.destroy();
    const span = Math.max(1, travel);
    const half = headW / 2 / Math.max(1, railW);
    fill = mapValue(hx, [0, span], [half, 1 - half]);
    seconds = mapValue(hx, [0, span], [0, length]);
    stopFill = styleEffect(fillEl, { scaleX: fill });
    offSeconds = seconds.on('change', show);
    lastSecond = -1;
    hx.set(headX(clock.elapsed.get(), length, travel));
    show(seconds.get());
  };

  const stopHead = styleEffect(head, { x: hx });
  const offClock = clock.elapsed.on('change', (t) => {
    if (!scrubbing) hx.set(headX(t, length, travel));
  });

  const arm = (): void => {
    stopDrag?.();
    if (preview) return;
    // Outside the scope: this drag is re-armed on resize, and every drag() made inside a scope adds a
    // cleanup the scope keeps until it ends. stopDrag (also called by destroy) tears it down instead.
    scope.ignore(() => {
      stopDrag = drag(head, {
        axis: 'x',
        x: hx,
        momentum: false,
        constraints: { left: 0, right: travel },
        elastic: 0,
        onStart: () => {
          scrubbing = true;
          clock.freeze();
          hx.stop();
        },
        onEnd: () => {
          scrubbing = false;
          clock.seek(seconds!.get());
        },
      });
    });
  };

  const seekTo = (fraction: number): void => {
    scrubbing = true;
    clock.freeze();
    live
      .slot('scrub:x')
      .animate(hx, clamp(fraction, 0, 1) * travel, SLIDE)
      .finished.then(() => {
        scrubbing = false;
        clock.seek(timeAt(hx.get(), travel, length));
      });
  };

  if (!preview) {
    rail.addEventListener('click', (e) => {
      if (e.target === head) return;
      const r = rail.getBoundingClientRect();
      seekTo((e.clientX - r.left - headW / 2) / Math.max(1, travel));
    }, { signal });
  }

  live.onDispose(() => {
    stopHead();
    stopFill?.();
    offSeconds?.();
    offClock();
    fill?.destroy();
    seconds?.destroy();
    hx.destroy();
  });

  return {
    el,
    setDuration(s) {
      length = s;
      rebind();
    },
    seekTo,
    measure() {
      const [w, hw] = [rail.clientWidth, head.offsetWidth];
      if (w === railW && hw === headW) return;
      [railW, headW, travel] = [w, hw, Math.max(0, w - hw)];
      rebind();
      arm();
    },
    destroy: () => stopDrag?.(),
  };
}
