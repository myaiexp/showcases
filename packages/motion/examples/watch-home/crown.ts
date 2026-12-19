// The digital crown: a knob with a ring of ticks; drag it, scroll over it or press it
import { drag, press, styleEffect, transformValue, type MotionValue, type MotionScope } from 'motion';
import type { Live } from '../../shared/live.ts';
import { ZOOM_MAX, ZOOM_MIN, zoomFromCrown } from './hex.ts';

const TICKS = 36;

/** Builds the crown into `parent`; its ticks turn with the zoom spring. */
export function buildCrown(parent: HTMLElement, live: Live, zoom: MotionValue<number>): HTMLButtonElement {
  const crown = document.createElement('button');
  crown.type = 'button';
  crown.className = 'wm-crown';
  crown.setAttribute('aria-label', 'Digital crown: drag or scroll to zoom, press to go home');
  const ticks = Array.from({ length: TICKS }, (_, i) => {
    const long = i % 3 === 0;
    return `<line x1="50" y1="${long ? 4 : 7}" x2="50" y2="12" transform="rotate(${(i * 360) / TICKS} 50 50)"/>`;
  }).join('');
  crown.innerHTML = `<span class="wm-ticks"><svg viewBox="0 0 100 100" aria-hidden="true">${ticks}</svg></span><span class="wm-knob"></span>`;
  parent.append(crown);
  const rotate = transformValue(() => zoom.get() * 540);
  live.onDispose(styleEffect(crown.querySelector<HTMLElement>('.wm-ticks')!, { rotate }));
  live.onDispose(() => rotate.destroy());
  return crown;
}

export interface CrownActions {
  zoom: MotionValue<number>;
  live: Live;
  scope: MotionScope;
  signal: AbortSignal;
  /** Pressing the crown (not dragging it): close the open app, or recentre the field. */
  home(): void;
}

/** Gestures on the crown. A drag that never moves it (constraints of zero) only reports its delta. Returns `setZoom`, which moves the zoom and the crown's own target together. */
export function bindCrown(crown: HTMLElement, { zoom, live, scope, signal, home }: CrownActions): (z: number) => void {
  let target = zoom.get();
  const setZoom = (z: number): void => {
    target = z;
    zoom.set(z);
  };
  scope.run(() => {
    drag(crown, {
      axis: 'y',
      constraints: { top: 0, bottom: 0 },
      elastic: 0,
      momentum: false,
      onMove: (_e, info) => setZoom(zoomFromCrown(target, { dragDy: info.delta.y })),
    });
    press(crown, () => {
      live.slot('crown:press').animate(crown, { scale: 0.92 }, { type: 'spring', bounce: 0.3, visualDuration: 0.2 });
      return (_e, info) => {
        live.slot('crown:press').animate(crown, { scale: 1 }, { type: 'spring', bounce: 0.4, visualDuration: 0.35 });
        if (info.success) home();
      };
    });
  });
  // On the crown only, never the window: the page keeps scrolling everywhere else.
  crown.addEventListener(
    'wheel',
    (e) => {
      const next = zoomFromCrown(target, { wheelDy: e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY });
      if (next === target && (next <= ZOOM_MIN || next >= ZOOM_MAX)) return; // already at the end: let the page scroll
      e.preventDefault();
      setZoom(next);
    },
    { passive: false, signal },
  );
  return setZoom;
}
