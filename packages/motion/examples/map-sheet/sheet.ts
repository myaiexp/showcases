// The bottom sheet: three detents, a drag that projects its release, and the map dimming as it rises
import { drag, mapValue, motionValue, styleEffect, transformValue, type MotionValue, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import { detentYs, projectDetent, rise as riseOf, soften, type Detent, type Detents } from './logic.ts';

export interface SheetDom {
  root: HTMLElement;
  sheet: HTMLElement;
  head: HTMLElement;
  /** The part of the sheet that is dragged when it is not scrolling. */
  body: HTMLElement;
  /** Inside `body`: the list's scroller, which scrolls at the full detent only. */
  scroll: HTMLElement;
  dim: HTMLElement;
  search: HTMLElement;
  hint: HTMLElement;
}

export interface Sheet {
  detent(): Detent;
  ys(): Detents;
  /** Springs to a detent. `velocity` (px/s, down is positive) carries on from a release. */
  setDetent(d: Detent, velocity?: number): void;
  /** After the scene's size changed: new detent heights, and the sheet seated at its detent. */
  fit(height: number, wide: boolean): void;
  /** True while the sheet is being dragged, and just after. */
  busy(): boolean;
  gestures(): void;
}

export function buildSheet(dom: SheetDom, live: Live, scope: ReturnType<typeof scopeMotion>): Sheet {
  const y = motionValue(0);
  let ys = detentYs(320);
  let current: Detent = 'half';
  let busy = false;
  let busyOff: (() => void) | undefined;

  // How far up the sheet is, 0 to 1. The map dims and the search bar condenses by it.
  const rise = transformValue(() => riseOf(y.get(), ys));
  const dim = mapValue(rise, [0, 0.5, 1], [0, 0.08, 0.5]);
  const squeeze = mapValue(rise, [0.4, 1], [1, 0.86]);
  const lift = mapValue(rise, [0.4, 1], [0, -2]);
  const hint = mapValue(rise, [0.35, 0.8], [1, 0]);
  live.onDispose(styleEffect(dom.sheet, { y }));
  live.onDispose(styleEffect(dom.dim, { opacity: dim }));
  live.onDispose(styleEffect(dom.search, { scale: squeeze, y: lift }));
  live.onDispose(styleEffect(dom.hint, { opacity: hint }));
  live.onDispose(() => [y, rise, dim, squeeze, lift, hint].forEach((v) => v.destroy()));

  const setDetent = (d: Detent, velocity = 0): void => {
    current = d;
    dom.root.dataset.detent = d;
    if (d !== 'full') dom.scroll.scrollTop = 0;
    live.slot('sheet:y').animate(y, ys[d], { type: 'spring', visualDuration: 0.5, bounce: 0.14, velocity });
  };

  /** One finger on `el` moves the sheet; where `scrolls`, it first scrolls the list at the full detent. */
  const grab = (el: HTMLElement, scrolls: boolean): void => {
    let y0 = 0;
    let s0 = 0;
    let atFull = false;
    // drag() would move `el` itself; this value takes its y so only the sheet moves.
    const sink: MotionValue<number> = motionValue(0);
    live.onDispose(() => sink.destroy());
    drag(el, {
      axis: 'y',
      momentum: false,
      y: sink,
      onStart: () => {
        busy = true;
        busyOff?.();
        live.slot('sheet:y').animate(y, y.get(), { duration: 0 });
        y0 = y.get();
        s0 = dom.scroll.scrollTop;
        // Settled at the full detent, not merely heading there: a sheet still rising is dragged, not scrolled.
        atFull = current === 'full' && y0 <= ys.full + 1;
      },
      onMove: (_e, info) => {
        const dy = info.offset.y;
        if (scrolls && atFull) {
          // Dragging the list up scrolls it; dragging it down at the top pulls the sheet down.
          const to = s0 - dy;
          dom.scroll.scrollTop = Math.max(0, to);
          y.set(soften(ys.full - Math.min(0, to), ys.full, ys.peek));
        } else {
          y.set(soften(y0 + dy, ys.full, ys.peek));
        }
      },
      onEnd: (_e, info) => {
        busyOff = live.after(0.1, () => (busy = false));
        if (scrolls && atFull && y.get() <= ys.full + 0.5) return;
        setDetent(projectDetent(y.get(), info.velocity.y, ys), info.velocity.y);
      },
    });
  };

  return {
    detent: () => current,
    ys: () => ys,
    setDetent,
    busy: () => busy,
    fit(height, wide) {
      ys = detentYs(height);
      dom.sheet.style.height = `${height - ys.full - (wide ? 12 : 0)}px`;
      live.slot('sheet:y').animate(y, ys[current], { duration: 0 });
      y.set(ys[current]);
    },
    gestures() {
      scope.run(() => {
        grab(dom.head, false);
        grab(dom.body, true);
      });
    },
  };
}
