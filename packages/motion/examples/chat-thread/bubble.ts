// One message: its DOM, the swipe-to-reply drag, the long-press for reactions and the voice-note playback
import { drag, mapValue, motionValue, press, styleEffect, type MotionValue } from 'motion';
import { escapeHtml as esc, fmtClock, fmtDuration, HOLD, poolKey, REPLY_ELASTIC, replyReached, waveHeights, type Msg } from './logic.ts';
import type { Ctx, Hooks } from './ctx.ts';

export interface Rec {
  msg: Msg;
  /** The slot-key prefix of this bubble, from its sequence number. */
  key: string;
  row: HTMLElement;
  bub: HTMLElement;
  card: HTMLElement;
  /** Gestures are created outside the scope: stop them when the bubble is trimmed or the piece ends. */
  destroy(): void;
  /** Springs the reaction badge on (or off with undefined). */
  react(emoji: string | undefined, animateIn: boolean): void;
  /** The swipe is off while the reaction bar is open. */
  swipe(on: boolean): void;
  play(): void;
}

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5v1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

function content(msg: Msg): string {
  const quote = msg.quote ? `<div class="ct-q"><b>${esc(msg.quote.who)}</b><span>${esc(msg.quote.text)}</span></div>` : '';
  const body =
    msg.kind === 'voice'
      ? `<div class="ct-voice"><button type="button" class="ct-play" aria-label="Play voice note">${PLAY}</button><div class="ct-wave">${waveHeights(msg.seed ?? 1)
          .map((h) => `<i style="height:${Math.round(h * 100)}%"></i>`)
          .join('')}</div><small>${fmtDuration(msg.seconds ?? 0)}</small></div>`
      : `<p>${esc(msg.text)}</p>`;
  return `${quote}${body}<span class="ct-meta">${fmtClock(msg.at)}</span><span class="ct-badge" aria-hidden="true"></span>`;
}

/** The row markup shared by a real message and the ghost that flies from the composer. */
export function rowEl(msg: Msg, who: string): HTMLElement {
  const row = document.createElement('div');
  row.className = `ct-row ${msg.mine ? 'mine' : 'theirs'}`;
  row.dataset.id = String(msg.id);
  row.innerHTML = `<span class="ct-arrow">${ARROW}</span><div class="ct-bub" role="group" aria-label="${msg.mine ? 'Your message' : `Message from ${esc(who)}`}, hold for reactions"><div class="ct-card">${content(msg)}</div></div>`;
  return row;
}

export function buildRec(msg: Msg, who: string, ctx: Ctx, hooks: Hooks, seq: number): Rec {
  const { live } = ctx;
  const row = rowEl(msg, who);
  // Sent messages share a layout id with the ghost that flies from the composer; the rest only shift.
  row.setAttribute(msg.mine ? 'data-layout-id' : 'data-layout', msg.mine ? `m-${msg.id}` : '');
  const bub = row.querySelector<HTMLElement>('.ct-bub')!;
  const card = row.querySelector<HTMLElement>('.ct-card')!;
  const badge = row.querySelector<HTMLElement>('.ct-badge')!;
  const key = poolKey(seq);
  const cleanups: VoidFunction[] = [];
  let stopDrag: VoidFunction | undefined;

  const react = (emoji: string | undefined, animateIn: boolean): void => {
    msg.reaction = emoji;
    badge.textContent = emoji ?? '';
    if (emoji) badge.dataset.on = '';
    else badge.removeAttribute('data-on');
    if (emoji && animateIn) live.slot(`${key}:badge`).animate(badge, { scale: [0, 1], y: [10, 0], rotate: [-25, 0] }, { type: 'spring', bounce: 0.6, visualDuration: 0.5 });
  };
  react(msg.reaction, false);

  let lit: HTMLElement | undefined;
  const play = (): void => {
    const wave = row.querySelector<HTMLElement>('.ct-wave');
    if (!wave) return;
    if (!lit) {
      lit = document.createElement('div');
      lit.className = 'ct-lit';
      lit.innerHTML = wave.innerHTML;
      wave.append(lit);
    }
    live.slot(`${key}:play`).animate(lit, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration: Math.min(msg.seconds ?? 2, 10), ease: 'linear' });
  };

  const bx: MotionValue<number> | undefined = ctx.preview ? undefined : motionValue(0);
  const swipe = (on: boolean): void => {
    stopDrag?.();
    stopDrag = undefined;
    if (!on || !bx) return;
    // Elastic bounds that only give to the right, and snap home on release; replying is decided from the offset.
    stopDrag = ctx.scope.ignore(() =>
      drag(bub, {
        axis: 'x',
        x: bx,
        constraints: { left: 0, right: 0 },
        elastic: { left: 0, right: REPLY_ELASTIC, top: 0, bottom: 0 },
        momentum: false,
        snapToOrigin: true,
        onEnd: (_e, info) => replyReached(info.offset.x, info.velocity.x) && hooks.reply(msg.id),
      }),
    );
  };

  if (bx) {
    const arrow = row.querySelector<HTMLElement>('.ct-arrow')!;
    const grow = mapValue(bx, [0, 34], [0.3, 1]);
    const fade = mapValue(bx, [3, 26], [0, 1]);
    cleanups.push(styleEffect(bub, { x: bx }), styleEffect(arrow, { scale: grow, opacity: fade }), () => [bx, grow, fade].forEach((v) => v.destroy()));
    swipe(true);
    // Moving first cancels the pending hold (press does that past 8px), so a swipe never opens reactions;
    // a hold that completes while the bubble is still decides for reactions instead.
    const stopPress = ctx.scope.ignore(() =>
      press(bub, () => ({ onActive: () => bx.get() < 2 && hooks.hold(msg.id) }), { hold: HOLD }),
    );
    cleanups.push(stopPress);
    // Not on ctx.signal: that lives until the piece ends, and a trimmed row must be free to go.
    const playBtn = row.querySelector('.ct-play');
    playBtn?.addEventListener('click', play);
    cleanups.push(() => playBtn?.removeEventListener('click', play));
  }

  return {
    msg,
    key,
    row,
    bub,
    card,
    swipe,
    react,
    play,
    destroy() {
      swipe(false);
      cleanups.splice(0).reverse().forEach((c) => c());
      // A finished stub on each slot stops whatever this bubble still animates and frees the slot.
      for (const k of ['in', 'badge', 'play']) live.slot(`${key}:${k}`).track({ stop: () => undefined, finished: Promise.resolve() });
    },
  };
}
