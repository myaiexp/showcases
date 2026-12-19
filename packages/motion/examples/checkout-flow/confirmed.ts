// The confirmed step: the receipt, a checkmark that draws itself, then confetti
import { thumbSvg } from './art.ts';
import { DELIVERY, PRODUCTS, type ProductId } from './data.ts';
import { SPRING, bindText, q, type Env } from './env.ts';
import type { Confetti } from './confetti.ts';
import { cardBrand, etaText, formatMoney, itemCount, orderNumber } from './logic.ts';

export interface Confirmed {
  /** Fills the receipt from the finished order (call before the step is shown). */
  fill(paid: { total: number; shipping: number; cardNumber: string }): void;
  /** Draws the checkmark and throws the confetti. */
  celebrate(): void;
  /** Drops the celebration if it has not played yet. */
  cancel(): void;
  /** Hides the checkmark and confetti for the next order. */
  reset(): void;
}

const BRAND_NAMES = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
  discover: 'Discover',
  unknown: 'Card',
} as const;

export function createConfirmed(env: Env, step: HTMLElement, confetti: Confetti): Confirmed {
  const { live, state } = env;
  const badge = q(step, '.badge');
  const ring = q(step, '.ring');
  const tick = q(step, '.tick');

  let stopCelebrate: (() => void) | null = null;
  let stopConfetti: (() => void) | null = null;
  const cancel = (): void => {
    stopCelebrate?.();
    stopConfetti?.();
    stopCelebrate = stopConfetti = null;
  };

  const hide = (): void => {
    cancel();
    live.slot('check:ring').animate(ring, { pathLength: 0 }, { duration: 0 });
    live.slot('check:tick').animate(tick, { pathLength: 0 }, { duration: 0 });
    confetti.clear();
  };

  hide();
  return {
    fill({ total, shipping, cardNumber }) {
      const option = DELIVERY.find((d) => d.id === state.delivery)!;
      const lead = state.lines[0]?.id as ProductId | undefined;
      if (lead) q(step, '.thumb[data-hero]').innerHTML = thumbSvg(lead);
      bindText(step, 'order', 'Order ' + orderNumber(state.orders) + ' is on its way.');
      bindText(step, 'items', itemCount(state.lines) + ' items from ' + state.lines.map((l) => PRODUCTS[l.id as ProductId].name).join(', '));
      bindText(step, 'ship', option.name + (shipping === 0 ? ', free' : ', ' + formatMoney(shipping)));
      bindText(step, 'eta', etaText(new Date(), option.minDays, option.maxDays));
      bindText(
        step,
        'paid',
        formatMoney(total) + ' with ' + BRAND_NAMES[cardBrand(cardNumber)] + (cardNumber ? ' ending ' + cardNumber.replace(/\D/g, '').slice(-4) : ''),
      );
    },
    celebrate() {
      live.slot('check:pop').animate(badge, { scale: [0.6, 1] }, { type: 'spring', visualDuration: 0.5, bounce: 0.4 });
      live.slot('check:ring').animate(ring, { pathLength: [0, 1] }, { duration: 0.5, ease: 'easeInOut' });
      live.slot('check:tick').animate(tick, { pathLength: [0, 1] }, { duration: 0.35, delay: 0.4, ease: 'easeOut' });
      stopConfetti?.();
      stopConfetti = live.after(0.5, () => {
        const box = badge.getBoundingClientRect();
        confetti.burst(box.left + box.width / 2, box.top + box.height / 2);
        live.slot('check:glow').animate(badge, { rotate: [-6, 0] }, SPRING);
      });
    },
    cancel,
    reset: hide,
  };
}
