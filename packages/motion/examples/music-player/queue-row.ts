// One queue row: its markup and, in the full view, swipe-to-remove and drag-the-handle-to-reorder
import { drag, mapValue, motionValue, styleEffect, transformValue, type scopeMotion } from 'motion';
import { LIFTED, type Live } from '../../shared/live.ts';
import { paintArt } from './covers.ts';
import { albumOf, type Track } from './data.ts';
import { ICONS } from './icons.ts';
import { fmtTime, slotFromDrag, swipeRemoves } from './logic.ts';

const SETTLE = { type: 'spring', visualDuration: 0.35, bounce: 0.25 } as const;
const LIFT = { type: 'spring', visualDuration: 0.2, bounce: 0.3 } as const;

export interface Row {
  el: HTMLElement;
  /** The row's own animated parts, for the sheet's stagger. */
  parts: HTMLElement[];
  /** Back to rest after the row has left the list. */
  reset(): void;
  destroy(): void;
}

/** What a row needs to know about the list it sits in. */
export interface RowHost {
  count(): number;
  indexOf(el: HTMLElement): number;
  /** Distance between two neighbouring rows' tops. */
  pitch(): number;
  /** Moves the row to `index`: the list shifts the rows it crosses with a layout animation. */
  move(el: HTMLElement, index: number): void;
  remove(id: string): void;
}

interface Deps {
  track: Track;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  preview: boolean;
  host: RowHost;
}

export function createRow({ track, live, scope, preview, host }: Deps): Row {
  const id = track.id;
  const el = document.createElement('li');
  el.className = 'mp-row';
  el.dataset.id = id;
  el.setAttribute('data-layout', '');
  el.innerHTML = `<div class="mp-row-bg"><span>Remove</span></div>
    <div class="mp-row-fg"><span class="mp-grip"${preview ? ' aria-hidden="true"' : ` role="button" aria-label="Drag to reorder ${track.title}"`}>${ICONS.grip}</span><div class="mp-art mp-row-art"></div>
    <div class="mp-row-text"><b></b><span></span></div><span class="mp-row-dur"></span></div>`;
  const q = (s: string): HTMLElement => el.querySelector<HTMLElement>(s)!;
  const [bg, fg, grip, text] = ['.mp-row-bg', '.mp-row-fg', '.mp-grip', '.mp-row-text'].map(q) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  paintArt(q('.mp-row-art'), albumOf(id));
  q('b').textContent = track.title;
  q('.mp-row-text span').textContent = track.artist;
  q('.mp-row-dur').textContent = fmtTime(track.seconds);
  const parts = [text, q('.mp-row-art')];

  if (preview) return { el, parts, reset: () => undefined, destroy: () => undefined };

  // sx: the swipe. hy: the handle's drag from where it grabbed. base: makes up for the rows the
  // dragged row has passed, so it stays under the pointer when its slot in the list changes.
  const sx = motionValue(0);
  const hy = motionValue(0);
  const base = motionValue(0);
  const lift = motionValue(1);
  const ty = transformValue(() => hy.get() + base.get());
  const hint = mapValue(sx, [-110, 0], [1, 0]);
  const fx = [styleEffect(fg, { x: sx, y: ty, scale: lift }), styleEffect(bg, { opacity: hint })];

  let startIndex = 0;
  let index = 0;
  let pitch = 1;
  let origin = 0;

  grip.addEventListener('pointerdown', (e) => e.stopPropagation());
  const stops = scope.run(() => [
    drag(fg, {
      axis: 'x',
      x: sx,
      momentum: false,
      constraints: { left: -1400, right: 0 },
      elastic: { right: 0.08 },
      onStart: () => sx.stop(),
      onEnd: (_e, info) => {
        const w = el.offsetWidth;
        if (swipeRemoves(info.offset.x, info.velocity.x, w)) {
          live.slot(`row-${id}:x`).animate(sx, -w, { duration: 0.2, ease: 'easeIn' }).finished.then(() => host.remove(id));
        } else {
          live.slot(`row-${id}:x`).animate(sx, 0, SETTLE);
        }
      },
    }),
    // The handle is inside the swipe's element, and Motion's drag lock is per axis, so a y drag here would not
    // stop the row's x drag: the pointerdown listener below keeps the grab from reaching the row.
    drag(grip, {
      axis: 'y',
      y: hy,
      momentum: false,
      onStart: () => {
        hy.stop();
        base.stop();
        pitch = host.pitch();
        startIndex = index = host.indexOf(el);
        origin = hy.get() + base.get();
        // The dragged row steps out of layout animations: it follows the pointer, the rest make room.
        el.removeAttribute('data-layout');
        el.setAttribute(LIFTED, '');
        el.dataset.drag = '';
        live.slot(`row-${id}:lift`).animate(lift, 1.04, LIFT);
      },
      onMove: (_e, info) => {
        const to = slotFromDrag(startIndex, info.offset.y + origin, pitch, host.count());
        if (to === index) return;
        base.set(base.get() - (to - index) * pitch);
        index = to;
        host.move(el, to);
      },
      onEnd: () => {
        el.setAttribute('data-layout', '');
        el.removeAttribute(LIFTED);
        delete el.dataset.drag;
        live.slot(`row-${id}:hy`).animate(hy, 0, SETTLE);
        live.slot(`row-${id}:base`).animate(base, 0, SETTLE);
        live.slot(`row-${id}:lift`).animate(lift, 1, SETTLE);
      },
    }),
  ]);

  return {
    el,
    parts,
    reset() {
      for (const v of [sx, hy, base]) v.jump(0);
      lift.jump(1);
      el.setAttribute('data-layout', '');
      el.removeAttribute(LIFTED);
      delete el.dataset.drag;
    },
    destroy() {
      stops.forEach((s) => s());
      fx.forEach((f) => f());
      [sx, hy, base, lift, ty, hint].forEach((v) => v.destroy());
    },
  };
}
