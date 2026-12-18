// Input: one pointer (mouse or finger) that leads the creature, and the idle wander that takes over
import { utils } from 'animejs';

export interface Aim {
  x: number;
  y: number;
  /** true while a pointer is leading, false while the creature swims on its own */
  led: boolean;
}

const IDLE_MS = 2000;

export interface Pointer {
  destroy: () => void;
  aim: (now: number, w: number, h: number, out: Aim) => Aim;
}

/** Lissajous blend of two incommensurate sine pairs: smooth, never repeating in a way you notice. */
export function wander(t: number, w: number, h: number, out: { x: number; y: number }): void {
  const ax = w * 0.4;
  const ay = h * 0.36;
  out.x = w / 2 + ax * (0.64 * Math.sin(0.37 * t + 1) + 0.36 * Math.sin(0.93 * t + 2.2));
  out.y = h / 2 + ay * (0.6 * Math.sin(0.53 * t) + 0.4 * Math.sin(1.31 * t + 0.7));
}

export function trackPointer(
  stage: HTMLElement,
  signal: AbortSignal,
  onTap: (x: number, y: number) => void,
): Pointer {
  let x = 0;
  let y = 0;
  let seen = -Infinity;
  const at = (e: PointerEvent): void => {
    const r = stage.getBoundingClientRect();
    x = utils.clamp(e.clientX - r.left, 0, r.width);
    y = utils.clamp(e.clientY - r.top, 0, r.height);
    seen = performance.now();
  };
  // Listeners die with the host's abort signal or with this local one, whichever comes first
  const local = new AbortController();
  const both = AbortSignal.any([signal, local.signal]);
  const on = (type: string, fn: (e: PointerEvent) => void): void =>
    stage.addEventListener(type, e => fn(e as PointerEvent), { signal: both });

  on('pointermove', at);
  on('pointerdown', e => {
    if ((e.target as Element).closest('.hud .picker')) return;
    at(e);
    onTap(x, y);
  });
  // A mouse that leaves hands over at once; a lifted finger lingers for the idle time
  on('pointerleave', e => {
    if (e.pointerType === 'mouse') seen = -Infinity;
  });
  on('pointerup', at);
  // A cancelled touch (the browser took the gesture) hands over to the wander at once
  on('pointercancel', () => {
    seen = -Infinity;
  });

  const state = { x: 0, y: 0 };
  return {
    destroy: () => local.abort(),
    aim(now, w, h, out) {
      if (now - seen < IDLE_MS) {
        out.x = x;
        out.y = y;
        out.led = true;
      } else {
        wander(now / 1000, w, h, state);
        out.x = state.x;
        out.y = state.y;
        out.led = false;
      }
      return out;
    },
  };
}
