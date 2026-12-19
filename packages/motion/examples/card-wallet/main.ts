// A wallet of payment cards: fan the stack, tilt and flip the front card, hold to pay
import { mapValue, scopeMotion, styleEffect } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import type { Ctx } from './ctx.ts';
import { CARDS } from './data.ts';
import { createLedger, type Ledger } from './ledger.ts';
import { cardSize, GAP_K } from './logic.ts';
import { createPay } from './pay.ts';
import { runPreview } from './preview.ts';
import { createStack } from './stack.ts';
import { createTilt, type Tilt } from './tilt.ts';
import './style.css';

/** Wide: the stack and the ledger side by side. The 560 px card keeps that layout. */
const WIDE_FROM = 760;
const CARD_WIDE_FROM = 520;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="cw${preview ? ' cw-small' : ''}"${preview ? '' : ' tabindex="0"'} aria-label="Card wallet" data-wide="false">
      <header class="cw-bar"><div class="cw-title"><b>Wallet</b><small>${CARDS.length} cards</small></div><div class="cw-ctl"></div></header>
      <section class="cw-left"><div class="cw-stage"></div><div class="cw-term"></div></section>
      <section class="cw-ledger" aria-label="Transactions"></section>
    </div>`;
  const root = el.querySelector<HTMLElement>('.cw')!;
  const stage = root.querySelector<HTMLElement>('.cw-stage')!;
  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  const observers: ResizeObserver[] = [];
  let disposed = false;
  const ctx: Ctx = { live, scope, signal: ac.signal, preview };

  let tilt: Tilt | undefined;
  let ledger: Ledger | undefined;
  let fanButton: HTMLButtonElement | undefined;
  const stack = createStack(stage, ctx, {
    onSelect(id, previous) {
      tilt?.rest(previous);
      ledger?.show(id);
    },
    onFan(open) {
      if (fanButton) fanButton.textContent = open ? 'Stack' : 'Fan out';
    },
  });
  tilt = createTilt(stage, stack, ctx);
  ledger = createLedger(root.querySelector<HTMLElement>('.cw-ledger')!, ctx, stack.front().id);
  const pay = createPay(root.querySelector<HTMLElement>('.cw-term')!, root, stage, stack, tilt, ledger, ctx);

  if (preview) {
    live.onDispose(runPreview({ live, stack, tilt, pay }));
  } else {
    // The hint fades as the fan opens (a mapValue of the fan).
    const hint = document.createElement('p');
    hint.className = 'cw-hint';
    hint.textContent = 'Drag down to fan \u00b7 tap a card \u00b7 tap its corner to flip';
    stage.append(hint);
    const fade = mapValue(stack.fan, [0, 0.3], [1, 0]);
    live.onDispose(styleEffect(hint, { opacity: fade }));
    live.onDispose(() => fade.destroy());

    // On-screen versions of the gestures, for keyboards and for anyone who prefers buttons.
    const ctl = root.querySelector<HTMLElement>('.cw-ctl')!;
    const button = (text: string, fn: () => void): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cw-btn';
      b.textContent = text;
      b.addEventListener('click', fn, { signal: ac.signal });
      ctl.append(b);
      return b;
    };
    fanButton = button('Fan out', () => stack.setFan(!stack.isOpen()));
    button('Flip', () => stack.flip());
    root.addEventListener('keydown', (e) => e.key === 'Escape' && stack.isOpen() && stack.setFan(false), { signal: ac.signal });
  }

  const fit = (): void => {
    root.dataset.wide = String(root.clientWidth >= (preview ? CARD_WIDE_FROM : WIDE_FROM));
    // The stage is exactly as tall as the fanned deck, and the pane centres stage and terminal together.
    const left = stage.parentElement!;
    const avail = Math.max(0, left.clientHeight - (left.lastElementChild as HTMLElement).offsetHeight);
    const { cw, ch } = cardSize(stage.clientWidth, avail);
    stage.style.height = `${Math.round(ch * (1 + 3 * GAP_K)) + 6}px`;
    stack.resize(cw, ch);
  };
  for (const target of [root, stage]) {
    const ro = new ResizeObserver(fit);
    ro.observe(target);
    observers.push(ro);
  }
  fit();

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    observers.forEach((o) => o.disconnect());
    ac.abort();
  };
};

export default mount;
