// One event: its element, the drag that moves it, the handle that resizes it
import { drag, motionValue, stagger, styleEffect, transformValue, type MotionValue } from 'motion';
import { LIFTED } from '../../shared/live.ts';
import { CALS, type Ev } from './data.ts';
import { LIFT, POP, SETTLE, type Ctx } from './ctx.ts';
import { DAY_MIN, LONG_DAYS, MIN_DUR, clamp, fmtRange, snapDur } from './logic.ts';

export type Mode = 'grid' | 'agenda';

/** What an event needs from the calendar around it. */
export interface EvHost {
  ppm: number;
  scroller: HTMLElement;
  selected(): number | undefined;
  /** A drag ended with the card's visual box at `rect`. */
  dropped(rec: EvEl, rect: DOMRect): void;
  /** The handle was released: the snapped duration. */
  resized(rec: EvEl, dur: number): void;
  toggle(id: number): void;
  remove(id: number): void;
  /** The keyboard's way to drag and resize: a day step, a minute step, or (resize) a duration step. */
  nudge(id: number, dDay: number, dMin: number, resize: boolean): void;
  /** The phone layout: the card is moved from a handle, so a finger on its body still scrolls the grid. */
  compact(): boolean;
}

export interface EvEl {
  ev: Ev;
  key: string;
  el: HTMLElement;
  card: HTMLElement;
  /** The height, in px (grid mode). */
  h: MotionValue<number> | undefined;
  /** Rewrites the text from the event's data. */
  paint(): void;
  /** Gives back the layout attributes a drag took off. */
  restore(): void;
  /** The card, dropped with its box at `from`, now rests at `to`: it glides across the gap. */
  settle(from: DOMRect, to: DOMRect): void;
  pop(): void;
  fadeIn(index: number, total: number): void;
  destroy(): void;
}

const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
/** A drag handler's event is a mouse, pointer or touch event. */
const pointerY = (e: MouseEvent | PointerEvent | TouchEvent, fallback: number): number => ('clientY' in e ? e.clientY : (e.touches[0]?.clientY ?? fallback));
const AUTO_EDGE = 46;
const AUTO_SPEED = 15;

export function createEventEl(ev: Ev, mode: Mode, ctx: Ctx, host: EvHost, key: string): EvEl {
  const { live } = ctx;
  const ppm = host.ppm;
  const grid = mode === 'grid';
  const interactive = !ctx.preview;
  // Fixed for this element's life: a switch of layout rebuilds the events, which re-arms them.
  const handled = grid && interactive && host.compact();
  const el = document.createElement('div');
  el.className = 'cw-ev';
  el.dataset.id = String(ev.id);
  el.dataset.cal = ev.cal;
  el.dataset.mode = mode;
  el.dataset.day = String(ev.day);
  el.setAttribute('role', 'group');
  // Every event is a layout node with its own shared id, so it flies to its place in the next view.
  el.setAttribute('data-layout', '');
  el.setAttribute('data-layout-id', `ev-${ev.id}`);
  el.innerHTML = `<div class="cw-card"><b class="cw-t"></b><span class="cw-tm"></span>${grid && interactive ? '<span class="cw-grip" aria-hidden="true"></span>' : ''}${handled ? '<span class="cw-move" aria-hidden="true">\u22ee\u22ee</span>' : ''}</div>${interactive ? `<button type="button" class="cw-del" tabindex="-1">${X}</button>` : ''}`;
  const card = el.querySelector<HTMLElement>('.cw-card')!;
  const title = el.querySelector<HTMLElement>('.cw-t')!;
  const time = el.querySelector<HTMLElement>('.cw-tm')!;
  const grip = el.querySelector<HTMLElement>('.cw-grip');
  const mover = el.querySelector<HTMLElement>('.cw-move') ?? card;
  const del = el.querySelector<HTMLElement>('.cw-del');
  if (interactive) el.tabIndex = 0;
  if (host.selected() === ev.id) el.dataset.sel = '';
  el.style.setProperty('--c', CALS[ev.cal].color);

  // dx/dy follow the pointer, comp makes up for the grid scrolling under it, lift and fade are the card's own.
  const dx = motionValue(0);
  const dy = motionValue(0);
  const comp = motionValue(0);
  const gy = motionValue(0);
  const lift = motionValue(1);
  const fade = motionValue(1);
  const radius = motionValue(8);
  const ty = transformValue(() => dy.get() + comp.get());
  const h = grid ? motionValue(ev.dur * ppm) : undefined;
  const fx = [styleEffect(card, { x: dx, y: ty, scale: lift, opacity: fade }), styleEffect(el, h ? { height: h, borderRadius: radius } : { borderRadius: radius })];
  const ac = new AbortController();
  const stops: VoidFunction[] = [];
  let stripped = false;
  let moved = false;

  const halt = (k: string): void => live.slot(`${key}:${k}`).track({ stop: () => undefined, finished: Promise.resolve() });
  const label = (dur: number): string => (grid ? fmtRange(ev.start, dur) : `${fmtRange(ev.start, dur)} \u00b7 ${CALS[ev.cal].name}`);

  const rec: EvEl = {
    ev,
    key,
    el,
    card,
    h,
    paint() {
      title.textContent = ev.title;
      time.textContent = label(ev.dur);
      el.dataset.day = String(ev.day);
      if (grid) el.dataset.short = String(ev.dur * ppm < 40);
      el.setAttribute('aria-label', `${ev.title}, ${LONG_DAYS[ev.day]} ${fmtRange(ev.start, ev.dur)}${interactive ? '. Delete removes it' : ''}`);
    },
    restore() {
      if (!stripped) return;
      stripped = false;
      el.setAttribute('data-layout', '');
      el.setAttribute('data-layout-id', `ev-${ev.id}`);
      el.removeAttribute(LIFTED);
      delete el.dataset.drag;
    },
    settle(from, to) {
      dx.jump(from.left - to.left);
      dy.jump(from.top - to.top);
      comp.jump(0);
      live.slot(`${key}:x`).animate(dx, 0, SETTLE);
      live.slot(`${key}:y`).animate(dy, 0, SETTLE);
      live.slot(`${key}:lift`).animate(lift, 1, SETTLE);
    },
    pop() {
      live.slot(`${key}:in`).animate(lift, [0.45, 1], POP);
      live.slot(`${key}:fade`).animate(fade, [0, 1], { duration: 0.16 });
    },
    fadeIn(index, total) {
      live.slot(`${key}:fade`).animate(fade, [0, 1], { duration: 0.32, delay: stagger(0.025)(index, total) });
    },
    destroy() {
      rec.restore();
      ac.abort();
      stops.splice(0).reverse().forEach((s) => s());
      // A finished stub on each slot stops whatever this event still animates and frees the slot: first, so
      // nothing is still writing to the values destroyed next.
      for (const k of ['x', 'y', 'lift', 'fade', 'h', 'in']) halt(k);
      fx.forEach((f) => f());
      [dx, dy, comp, gy, lift, fade, radius, ty, h].forEach((v) => v?.destroy());
    },
  };
  rec.paint();

  if (interactive) {
    const { signal } = ac;
    el.addEventListener('pointerdown', () => (moved = false), { signal });
    el.addEventListener('click', (e) => {
      if (moved) moved = false;
      else if (!(e.target as Element).closest('.cw-del')) host.toggle(ev.id);
    }, { signal });
    el.addEventListener('keydown', (e) => {
      const arrow = ({ ArrowUp: [0, -15], ArrowDown: [0, 15], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number] | undefined>)[e.key];
      if (arrow) host.nudge(ev.id, arrow[0], arrow[1], e.shiftKey);
      else if (e.key === 'Delete' || e.key === 'Backspace') host.remove(ev.id);
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === el) host.toggle(ev.id);
      else return;
      e.preventDefault();
    }, { signal });
    del?.addEventListener('click', () => host.remove(ev.id), { signal });
    del?.setAttribute('aria-label', `Delete ${ev.title}`);

    if (grid && grip) {
      // The handle sits inside the card, and Motion's drag lock is per axis: a y drag here would not stop the
      // card's own drag, so its pointerdown never reaches the card.
      grip.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
      let lastY = 0;
      let origin = 0;
      let h0 = 0;
      let stopAuto: VoidFunction | undefined;
      const tick = (): void => {
        const sc = host.scroller;
        const r = sc.getBoundingClientRect();
        const head = (sc.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
        const low = r.top + head + AUTO_EDGE;
        const high = r.bottom - AUTO_EDGE;
        const v = lastY > high ? ((lastY - high) / AUTO_EDGE) * AUTO_SPEED : lastY < low ? -((low - lastY) / AUTO_EDGE) * AUTO_SPEED : 0;
        if (!v) return;
        sc.scrollTop += v;
        comp.set(sc.scrollTop - origin);
      };
      // Created outside the scope with their stops kept: each event is destroyed when it goes.
      stops.push(
        ctx.scope.ignore(() =>
          drag(mover, {
            x: dx,
            y: dy,
            momentum: false,
            onStart: (e) => {
              moved = true;
              halt('x');
              halt('y');
              origin = host.scroller.scrollTop;
              lastY = pointerY(e, lastY);
              comp.jump(0);
              // The dragged event steps out of layout animations: it follows the pointer, the others make room.
              stripped = true;
              el.removeAttribute('data-layout');
              el.removeAttribute('data-layout-id');
              el.setAttribute(LIFTED, '');
              el.dataset.drag = '';
              live.slot(`${key}:lift`).animate(lift, 1.05, LIFT);
              stopAuto = live.every(1 / 60, tick);
            },
            onMove: (e) => {
              lastY = pointerY(e, lastY);
            },
            onEnd: () => {
              stopAuto?.();
              stopAuto = undefined;
              host.dropped(rec, card.getBoundingClientRect());
            },
          }),
        ),
        () => stopAuto?.(),
        ctx.scope.ignore(() =>
          drag(grip, {
            axis: 'y',
            y: gy,
            momentum: false,
            onStart: () => {
              moved = true;
              halt('h');
              h0 = h!.get();
              el.dataset.resize = '';
            },
            onMove: (_e, info) => {
              h!.set(clamp(h0 + info.offset.y, MIN_DUR * ppm, (DAY_MIN - ev.start) * ppm));
              time.textContent = label(snapDur(h!.get(), ppm, ev.start));
            },
            onEnd: () => {
              delete el.dataset.resize;
              host.resized(rec, snapDur(h!.get(), ppm, ev.start));
            },
          }),
        ),
      );
      // Arming writes the element's own values: set the starting ones after it.
      dx.set(0);
      dy.set(0);
    }
  }
  return rec;
}
