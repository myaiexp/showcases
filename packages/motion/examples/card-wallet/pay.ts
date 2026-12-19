// Hold to pay: a press with hold fills a ring, the card arcs to the terminal, a check draws
import { arc, mapValue, motionValue, press, styleEffect, svgEffect, transformValue } from 'motion';
import { IDLE, type Ctx } from './ctx.ts';
import { PURCHASES } from './data.ts';
import type { Ledger } from './ledger.ts';
import { formatMoney, HOLD_PAY, nextIndex, PAY_BACK, PAY_FLY, PAY_REST, payOffset } from './logic.ts';
import type { Stack } from './stack.ts';
import type { Tilt } from './tilt.ts';

export interface Pay {
  /** Pays now: the card dips to the terminal and back. Ignored while one is under way. */
  run(): void;
  /** The card's version of a hold: the ring fills by itself, then the payment runs. */
  demo(): void;
}

const POS_ICON =
  '<rect x="20" y="13" width="24" height="38" rx="4"/><rect x="24.5" y="18" width="15" height="9" rx="1.5"/>' +
  '<circle cx="27" cy="34" r="1.2"/><circle cx="32" cy="34" r="1.2"/><circle cx="37" cy="34" r="1.2"/>' +
  '<circle cx="27" cy="40" r="1.2"/><circle cx="32" cy="40" r="1.2"/><circle cx="37" cy="40" r="1.2"/>' +
  '<circle cx="27" cy="46" r="1.2"/><circle cx="32" cy="46" r="1.2"/><circle cx="37" cy="46" r="1.2"/>';

/** Builds the terminal into `parent`. `root` carries `data-busy` while a payment is under way. */
export function createPay(parent: HTMLElement, root: HTMLElement, stage: HTMLElement, stack: Stack, tilt: Tilt, ledger: Ledger, ctx: Ctx): Pay {
  const { live } = ctx;
  parent.innerHTML = `
    <button class="cw-paybtn" type="button" aria-label="Hold to pay">
      <svg class="cw-pring" viewBox="0 0 64 64" aria-hidden="true"><circle class="cw-ring-bg" cx="32" cy="32" r="29"/><circle class="cw-ring" cx="32" cy="32" r="29"/></svg>
      <svg class="cw-pglyph" viewBox="0 0 64 64" aria-hidden="true"><g class="cw-pos">${POS_ICON}</g><path class="cw-check" d="M20 33 L29 42 L45 23"/></svg>
    </button>
    <span class="cw-term-text"><b>Hold to pay</b><small></small></span>`;
  const btn = parent.querySelector<HTMLButtonElement>('.cw-paybtn')!;
  const caption = parent.querySelector<HTMLElement>('.cw-term-text small')!;
  let n = 0;
  const label = (): void => {
    const p = PURCHASES[n]!;
    caption.textContent = `${formatMoney(p.cents)} \u00b7 ${p.merchant}`;
  };
  label();

  // fill is the hold's progress; ok is the checkmark. The ring's colour is a mapValue of ok.
  const fill = motionValue(0);
  const ok = motionValue(0);
  const tint = mapValue(ok, [0, 1], ['#8ab4ff', '#5be3a0']);
  const iconOpacity = transformValue(() => 1 - Math.min(1, ok.get() * 3));
  live.onDispose(svgEffect(btn.querySelector<SVGElement>('.cw-ring')!, { pathLength: fill, stroke: tint }));
  live.onDispose(svgEffect(btn.querySelector<SVGElement>('.cw-check')!, { pathLength: ok }));
  live.onDispose(styleEffect(btn.querySelector<SVGElement>('.cw-pos') as unknown as HTMLElement, { opacity: iconOpacity }));
  live.onDispose(() => [fill, ok, tint, iconOpacity].forEach((v) => v.destroy()));

  let busy = false;
  const run = (): void => {
    if (busy) return;
    busy = true;
    root.dataset.busy = 'true';
    const front = stack.front();
    const purchase = PURCHASES[n]!;
    if (stack.isOpen()) stack.setFan(false);
    if (front.flipped) stack.flip(front.id);
    tilt.rest(front.id);
    const s = stage.getBoundingClientRect();
    const t = btn.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (s.left + s.width / 2);
    const dy = payOffset(t.top + t.height / 2, s.top, stack.size.ch);

    // The card leaves along an arc: x and y both given, so the path can bend between them.
    live.slot('pay:card').animate(
      front.pay,
      { x: [0, dx], y: [0, dy], scale: [1, 0.5], rotateX: [0, 26] },
      { duration: PAY_FLY, ease: [0.45, 0, 0.2, 1], path: arc({ strength: 0.55 }) },
    );
    live.after(PAY_FLY, () => {
      ledger.charge(front.id, purchase);
      n = nextIndex(n, PURCHASES.length);
      label();
      live.slot('pay:check').animate(ok, 1, { duration: 0.5, ease: 'easeOut' });
    });
    live.after(PAY_FLY + PAY_REST, () => {
      live.slot('pay:card').animate(
        front.pay,
        { x: [dx, 0], y: [dy, 0], scale: [0.5, 1], rotateX: [26, 0] },
        { duration: PAY_BACK, ease: [0.3, 0, 0.2, 1], path: arc({ strength: 0.4 }) },
      );
      live.slot('pay:check').animate(ok, 0, { duration: 0.3 });
      live.slot('pay:ring').animate(fill, 0, { type: 'spring', bounce: 0.2, visualDuration: 0.5 });
    });
    live.after(PAY_FLY + PAY_REST + PAY_BACK, () => {
      busy = false;
      delete root.dataset.busy;
    });
  };

  if (ctx.preview) {
    return {
      run,
      demo() {
        live.slot('pay:ring').animate(fill, 1, { duration: HOLD_PAY, ease: 'linear' });
        live.after(HOLD_PAY, run);
      },
    };
  }

  // press() hold: onHold reports 0..1 and onActive fires the moment the hold is reached, with the finger still down.
  // Letting go early gives success false, and the ring springs back. (hold is documented in the d.ts; press.md covers press.)
  ctx.scope.run(() => {
    press(
      btn,
      () => {
        if (busy) return;
        let done = false;
        live.slot('pay:btn').animate(btn, { scale: 0.94 }, { type: 'spring', bounce: 0.2, visualDuration: 0.2 });
        live.slot('pay:ring').track(IDLE);
        return {
          onHold: (p) => fill.set(p),
          onActive: () => {
            done = true;
            run();
          },
          onComplete: () => {
            live.slot('pay:btn').animate(btn, { scale: 1 }, { type: 'spring', bounce: 0.5, visualDuration: 0.35 });
            if (!done) live.slot('pay:ring').animate(fill, 0, { type: 'spring', bounce: 0.35, visualDuration: 0.5 });
          },
        };
      },
      { hold: HOLD_PAY },
    );
  });
  return { run, demo: () => undefined };
}
