// Segmented control: the indicator stretches across to the new segment, then settles; the price rolls
import { animate, createTimeline, utils } from 'animejs';
import type { Ctx } from './channels.ts';
import { createRoller } from './roller.ts';

export interface Plan {
  el: HTMLElement;
  select(index: number): void;
}

export function mountPlan(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Plan {
  const el = root.querySelector<HTMLElement>('.mi-seg')!;
  const ind = el.querySelector<HTMLElement>('.mi-ind')!;
  const segs = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const amount = createRoller(root.querySelector<HTMLElement>('.mi-amount')!, ctx, segs[0]!.dataset.price!);
  const per = createRoller(root.querySelector<HTMLElement>('.mi-per')!, ctx, segs[0]!.dataset.per!);
  let index = 0;

  const span = (i: number): { l: number; w: number } => ({ l: segs[i]!.offsetLeft, w: segs[i]!.offsetWidth });
  let running = false; // a select tween is in flight
  const place = (): void => {
    const { l, w } = span(index);
    if (running) {
      // Retarget the running tween's settle step to the new geometry instead of snapping.
      running = false; // the replaced timeline never reaches its closing call
      ctx.ch.play(ind, animate(ind, { x: l, width: w, duration: 240, ease: 'outQuad' }));
    } else utils.set(ind, { x: l, width: w });
  };
  place();
  const ro = new ResizeObserver(place);
  ro.observe(el);
  signal.addEventListener('abort', () => ro.disconnect(), { once: true });

  const select = (next: number): void => {
    if (next === index) return;
    const from = span(index);
    const to = span(next);
    const dir = next > index ? 1 : -1;
    const left = Math.min(from.l, to.l);
    const right = Math.max(from.l + from.w, to.l + to.w);
    index = next;
    running = true;
    segs.forEach((s, i) => {
      s.setAttribute('aria-checked', String(i === next));
      s.tabIndex = i === next ? 0 : -1;
    });
    // Stretch to cover both segments, then let the trailing edge catch up with a small overshoot.
    ctx.ch.play(
      ind,
      createTimeline()
        .add(ind, { x: dir > 0 ? from.l : to.l, width: right - left, duration: 170, ease: 'outQuad' })
        .add(ind, { x: to.l, width: to.w, duration: 520, ease: 'outElastic(1, .6)' })
        .call(() => (running = false)),
    );
    const seg = segs[next]!;
    const prev = Number(amount.text);
    const price = Number(seg.dataset.price);
    amount.set(seg.dataset.price!, price > prev ? 1 : -1);
    per.set(seg.dataset.per!, dir as 1 | -1);
  };

  segs.forEach((s, i) => {
    s.tabIndex = i === 0 ? 0 : -1;
    s.addEventListener('click', () => select(i), { signal });
  });
  el.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (index + step + segs.length) % segs.length;
    select(n);
    segs[n]!.focus();
  }, { signal });
  return { el, select };
}
