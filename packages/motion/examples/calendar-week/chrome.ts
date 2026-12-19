// The bar, day strip, mini-month and legend around the grid
import { drag, motionValue, styleEffect, type MotionValue } from 'motion';
import type { Ctx, View } from './ctx.ts';
import { CALS, CAL_IDS, TODAY } from './data.ts';
import type { Model } from './model.ts';
import { DAYS, LONG_DAYS, dateOf, dayTitle, monthCells, swipeStep, weekTitle } from './logic.ts';

export interface ChromeHooks {
  setView(view: View): void;
  setDay(day: number): void;
  stepDay(by: -1 | 1): void;
  add(): void;
}

export interface Chrome {
  /** Points the title, the view switch, the strip and the mini-month at the view and day. Run it inside a layout update. */
  sync(view: View, day: number): void;
  /** Rewrites the legend's counts. */
  legend(): void;
}

/** A highlight that belongs to one button at a time: moving it removes it and adds one with the same layout id. */
function pillMover(ctx: Ctx, id: string, radius: number): (to: HTMLElement) => void {
  let cur: HTMLElement | undefined;
  let stop: VoidFunction | undefined;
  let value: MotionValue<number> | undefined;
  const release = (): void => {
    stop?.();
    value?.destroy();
    cur?.remove();
    cur = stop = value = undefined;
  };
  ctx.live.onDispose(release);
  return (to) => {
    if (cur?.parentElement === to) return;
    release();
    const pill = document.createElement('span');
    pill.className = 'cw-pill';
    pill.setAttribute('data-layout-id', id);
    // Corner radii that animateLayout corrects are motion values, so the pill's corners don't squash.
    value = motionValue(radius);
    stop = styleEffect(pill, { borderRadius: value });
    to.prepend(pill);
    cur = pill;
  };
}

export function buildChrome(ctx: Ctx, model: Model, hooks: ChromeHooks): Chrome {
  const { root, signal, preview } = ctx;
  const q = <T extends HTMLElement>(s: string): T => root.querySelector<T>(s)!;
  const title = q('.cw-title h2');
  const sub = q('.cw-title small');
  const segs = [...root.querySelectorAll<HTMLElement>('.cw-seg button')];
  const chipsEl = q('.cw-chips');
  chipsEl.innerHTML = DAYS.map((d, i) => `<button type="button" class="cw-chip" data-day="${i}" aria-label="${LONG_DAYS[i]} ${dateOf(i)}"><span>${d.slice(0, 1)}</span><b>${dateOf(i)}</b></button>`).join('');
  const chips = [...chipsEl.querySelectorAll<HTMLElement>('.cw-chip')];
  chips[TODAY]?.setAttribute('data-today', '');
  const mini = q('.cw-mini-grid');
  const cells = preview
    ? []
    : monthCells().map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cw-cell';
        b.textContent = String(c.n);
        if (c.other) b.dataset.other = '';
        if (c.day >= 0) {
          b.dataset.day = String(c.day);
          b.setAttribute('aria-label', `${LONG_DAYS[c.day]} ${c.n} December`);
        } else {
          b.disabled = true;
        }
        if (c.day === TODAY) b.dataset.today = '';
        mini.append(b);
        return b;
      });
  const legend = q('.cw-legend');
  if (!preview) {
    legend.innerHTML = CAL_IDS.map((id) => `<li data-cal="${id}" style="--c:${CALS[id].color}"><i></i><span>${CALS[id].name}</span><b></b></li>`).join('');
  }
  const counts = [...legend.querySelectorAll<HTMLElement>('li b')];

  const segPill = pillMover(ctx, 'cw-seg', 9);
  const chipPill = pillMover(ctx, 'cw-chip', 12);

  if (!preview) {
    const on = (el: Element, type: string, fn: (e: Event) => void): void => el.addEventListener(type, fn, { signal });
    segs.forEach((b) => on(b, 'click', () => hooks.setView(b.dataset.v as View)));
    chips.forEach((b) =>
      on(b, 'click', () => {
        if (swiped) swiped = false;
        else hooks.setDay(Number(b.dataset.day));
      }),
    );
    cells.forEach((b) => b.dataset.day && on(b, 'click', () => hooks.setDay(Number(b.dataset.day))));
    root.querySelector('.cw-prev')?.addEventListener('click', () => hooks.stepDay(-1), { signal });
    root.querySelector('.cw-next')?.addEventListener('click', () => hooks.stepDay(1), { signal });
    root.querySelector('.cw-today')?.addEventListener('click', () => hooks.setDay(TODAY), { signal });
    root.querySelector('.cw-add')?.addEventListener('click', () => hooks.add(), { signal });
    root.querySelectorAll('.cw-head').forEach((b) => on(b, 'click', () => hooks.setDay(Number((b as HTMLElement).dataset.day))));

    // The strip is a pager: drag it sideways and, on release, the swipe's projected end picks the previous or next day.
    const sx = motionValue(0);
    ctx.live.onDispose(styleEffect(chipsEl, { x: sx }));
    ctx.live.onDispose(() => sx.destroy());
    // A short fast swipe can end on the chip it began on, and the browser then clicks it: that click is ignored.
    let swiped = false;
    chipsEl.addEventListener('pointerdown', () => (swiped = false), { signal });
    const stop = ctx.scope.ignore(() =>
      drag(chipsEl, {
        axis: 'x',
        x: sx,
        constraints: { left: 0, right: 0 },
        elastic: 0.45,
        momentum: false,
        snapToOrigin: true,
        onEnd: (_e, info) => {
          const by = swipeStep(info.offset.x, info.velocity.x, chipsEl.clientWidth);
          swiped = by !== 0 || Math.abs(info.offset.x) > 6;
          if (by) hooks.stepDay(by);
        },
      }),
    );
    ctx.live.onDispose(stop);
  }

  return {
    sync(view, day) {
      title.textContent = view === 'day' ? dayTitle(day) : view === 'week' ? weekTitle() : 'Agenda';
      sub.textContent = view === 'day' ? (day === TODAY ? 'Today' : day < TODAY ? 'Earlier this week' : 'Later this week') : view === 'week' ? 'Week 51' : weekTitle();
      for (const b of segs) {
        const sel = b.dataset.v === view;
        b.toggleAttribute('data-on', sel);
        b.setAttribute('aria-pressed', String(sel));
        if (sel) segPill(b);
      }
      chips.forEach((b, i) => {
        b.toggleAttribute('data-on', i === day);
        b.setAttribute('aria-pressed', String(i === day));
      });
      chipPill(chips[day]!);
      for (const c of cells) c.toggleAttribute('data-on', c.dataset.day === String(day));
      root.querySelectorAll('.cw-head').forEach((b, i) => b.toggleAttribute('data-on', i === day));
    },
    legend() {
      CAL_IDS.forEach((id, i) => counts[i] && (counts[i]!.textContent = String(model.count(id))));
    },
  };
}
