// The reaction bar: the rest of the thread blurs (transformValue filter), the bubble lifts, the emoji pop out in a stagger
import { motionValue, stagger, styleEffect, transformValue } from 'motion';
import type { Ctx } from './ctx.ts';
import { placeBar, REACTIONS, type Box } from './logic.ts';
import type { Thread } from './thread.ts';

export interface Reactions {
  open(id: number): void;
  /** Picks an emoji for the open bubble (the same one again takes it off) and closes. */
  pick(emoji: string): void;
  close(): void;
  isOpen(): boolean;
}

const REPLY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5v1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const box = (r: DOMRect): Box => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/** `body` is the positioned area over the thread; `reply` is what the bar's arrow button does. */
export function createReactions(ctx: Ctx, thread: Thread, body: HTMLElement, reply: (id: number) => void): Reactions {
  const { live } = ctx;
  const over = document.createElement('div');
  over.className = 'ct-over';
  over.innerHTML = `<div class="ct-scrim"></div><div class="ct-lift"></div>
    <div class="ct-react" role="toolbar" aria-label="Reactions">${REACTIONS.map((e) => `<button type="button" data-emoji="${e}" aria-label="React ${e}">${e}</button>`).join('')}<button type="button" class="ct-ract" aria-label="Reply">${REPLY_ICON}</button></div>`;
  body.append(over);
  const lift = over.querySelector<HTMLElement>('.ct-lift')!;
  const bar = over.querySelector<HTMLElement>('.ct-react')!;
  const buttons = [...bar.querySelectorAll<HTMLElement>('button')];

  // The thread blurs through a filter that is computed from one number.
  const blur = motionValue(0);
  const filter = transformValue(() => (blur.get() < 0.05 ? 'none' : `blur(${blur.get()}px) brightness(0.8)`));
  live.onDispose(styleEffect(thread.scroller, { filter }));
  live.onDispose(() => [blur, filter].forEach((v) => v.destroy()));

  let openId: number | undefined;
  let cancelHide: VoidFunction | undefined;

  const close = (): void => {
    if (openId === undefined) return;
    const rec = thread.rec(openId);
    openId = undefined;
    rec?.swipe(true);
    // The open message may have been trimmed meanwhile: then the piece's root takes the focus.
    if (over.contains(document.activeElement)) (rec?.bub ?? ctx.root).focus({ preventScroll: true });
    live.slot('react:blur').animate(blur, 0, { duration: 0.25 });
    live.slot('react:fade').animate(over, { opacity: 0 }, { duration: 0.18 });
    cancelHide = live.after(0.2, () => over.removeAttribute('data-open'));
  };

  const open = (id: number): void => {
    const rec = thread.rec(id);
    if (!rec || openId !== undefined) return;
    openId = id;
    cancelHide?.();
    rec.swipe(false);
    const clone = rec.bub.cloneNode(true) as HTMLElement;
    for (const a of ['tabindex', 'role', 'aria-label', 'draggable']) clone.removeAttribute(a);
    lift.replaceChildren(clone);
    over.dataset.open = '';
    const area = body.getBoundingClientRect();
    const b = rec.card.getBoundingClientRect();
    const at = placeBar(box(b), box(area), rec.msg.mine, { w: bar.offsetWidth, h: bar.offsetHeight });
    Object.assign(lift.style, { left: `${b.left - area.left}px`, top: `${at.bubbleY}px`, width: `${b.width}px` });
    Object.assign(bar.style, { left: `${at.barX}px`, top: `${at.barY}px` });
    buttons.forEach((el) => el.classList.toggle('on', el.dataset.emoji === rec.msg.reaction));
    live.slot('react:blur').animate(blur, 7, { duration: 0.3 });
    live.slot('react:fade').animate(over, { opacity: [0, 1] }, { duration: 0.2 });
    live.slot('react:lift').animate(clone, { scale: [1, 1.05] }, { type: 'spring', bounce: 0.5, visualDuration: 0.35 });
    live.slot('react:pop').animate(buttons, { opacity: [0, 1], scale: [0.2, 1], y: [16, 0] }, { type: 'spring', bounce: 0.5, visualDuration: 0.42, delay: stagger(0.045) });
    if (!ctx.preview) buttons[0]!.focus({ preventScroll: true });
  };

  const pick = (emoji: string): void => {
    const rec = openId === undefined ? undefined : thread.rec(openId);
    close();
    if (rec) rec.react(rec.msg.reaction === emoji ? undefined : emoji, true);
  };

  if (!ctx.preview) {
    const opts = { signal: ctx.signal };
    over.querySelector('.ct-scrim')!.addEventListener('pointerdown', close, opts);
    bar.addEventListener(
      'click',
      (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLElement>('button');
        if (!btn) return;
        if (btn.dataset.emoji) return pick(btn.dataset.emoji);
        const id = openId;
        close();
        if (id !== undefined) reply(id);
      },
      opts,
    );
  }

  return { open, pick, close, isOpen: () => openId !== undefined };
}
