// Step navigation: each change is an animateView with a shared thumbnail
import type { Cart } from './cart.ts';
import { thumbSvg } from './art.ts';
import type { Confirmed } from './confirmed.ts';
import type { Delivery } from './delivery.ts';
import { SPRING, bindText, q, qa, type Env } from './env.ts';
import type { Payment } from './payment.ts';
import type { StepEls } from './steps.ts';
import type { Summary } from './summary.ts';
import { START_LINES, type ProductId } from './data.ts';
import { STEPS, direction, itemCount, nextStep, prevStep, stepIndex, type StepName } from './logic.ts';

export interface Flow {
  el: HTMLElement;
  go(to: StepName, during?: () => void): void;
  /** Re-reads the cart into the step on screen (item count, enabled buttons). */
  sync(): void;
  next(): void;
  back(): void;
  /** "Shop again": a fresh bag, fresh fields, back to the cart. */
  again(): void;
  /** Finishes the payment: the confirmed step, then the checkmark and confetti. */
  pay(): void;
}

export interface Parts {
  stage: HTMLElement;
  steps: StepEls;
  cart: Cart;
  delivery: Delivery;
  payment: Payment;
  confirmed: Confirmed;
  summary: Summary;
}

const LABELS: Record<StepName, string> = {
  cart: 'Bag',
  delivery: 'Delivery',
  payment: 'Payment',
  confirmed: 'Done',
};
const SHIFT = 56;

/** The step bar: four buttons and one indicator that slides between them. */
function buildBar(doc: Document): HTMLElement {
  const bar = doc.createElement('nav');
  bar.className = 'bar';
  bar.setAttribute('aria-label', 'Checkout steps');
  bar.innerHTML =
    '<ol>' +
    STEPS.map((s, i) => `<li data-step="${s}"><button type="button" data-go="${s}"><b>${i + 1}</b><span>${LABELS[s]}</span></button></li>`).join('') +
    '</ol>';
  return bar;
}

export function createFlow(env: Env, p: Parts): Flow {
  const { M, doc, live, state } = env;
  const bar = buildBar(doc);
  const ind = doc.createElement('i');
  ind.className = 'ind';
  ind.setAttribute('data-layout', '');
  // Corner radius as a motion value so the sliding indicator keeps round ends while it stretches (layout-animations.md).
  const stopRadius = M.styleEffect(ind, { borderRadius: M.motionValue(3) });
  live.onDispose(stopRadius);
  let paid = false;
  let busy = false;
  let dead = false;
  let pending: { to: StepName; during?: () => void } | null = null;
  let stopCelebrate: (() => void) | null = null;
  live.onDispose(() => {
    dead = true;
    pending = null;
  });

  const lead = (): ProductId => (state.lines[0]?.id ?? START_LINES[0]!.id) as ProductId;

  /** Marks the bar for `to`: current, done, and where the indicator sits. */
  const markBar = (to: StepName): void => {
    for (const li of qa(bar, 'li')) {
      const i = stepIndex(li.dataset.step as StepName);
      li.classList.toggle('done', i < stepIndex(to));
      q(li, 'button').setAttribute('aria-current', i === stepIndex(to) ? 'step' : 'false');
      if (i === stepIndex(to)) li.append(ind);
    }
  };

  /** Brings the step up to date with the cart; runs inside the view update, just before it is shown. */
  const refresh = (to: StepName): void => {
    const el = p.steps[to];
    bindText(el, 'count', itemCount(state.lines) + (itemCount(state.lines) === 1 ? ' item' : ' items'));
    const thumb = el.querySelector<HTMLElement>('.thumb[data-hero]');
    if (thumb && to !== 'confirmed' && thumb.dataset.lead !== lead()) {
      thumb.dataset.lead = lead();
      thumb.innerHTML = thumbSvg(lead());
    }
    if (to === 'cart') p.cart.markHero();
    if (to === 'delivery') p.delivery.refresh();
    if (to === 'payment') p.payment.setTotal(p.summary.total());
    if (to === 'confirmed')
      p.confirmed.fill({
        total: p.summary.total(),
        shipping: p.summary.shipping(),
        cardNumber: p.payment.fields().number,
      });
    const forward = el.querySelector<HTMLButtonElement>('[data-act="next"]');
    if (to === 'cart' && forward) forward.disabled = state.lines.length === 0;
  };

  const allowed = (to: StepName): boolean => {
    if (to === 'cart') return true;
    if (!state.lines.length) return false;
    return to !== 'confirmed' || paid;
  };

  /** One transition at a time: while one runs, only the latest request is kept and runs when it finishes. */
  const go = (to: StepName, during?: () => void): void => {
    if (!allowed(to)) return;
    if (!busy) run(to, during);
    else pending = to === state.step ? null : { to, during };
  };

  const run = (to: StepName, during?: () => void): void => {
    const from = state.step;
    if (to === from) return;
    if (from === 'confirmed') {
      stopCelebrate?.();
      p.confirmed.cancel();
    }
    const dir = direction(from, to);
    state.step = to;
    const hero = doc.querySelector('[data-hero]');
    const update = (): void => {
      during?.();
      refresh(to);
      p.stage.replaceChildren(p.steps[to]);
      p.stage.dataset.step = to;
      // Focus moves to the new step's heading, so it is not lost when the pressed button leaves the view.
      if (!env.preview) q(p.steps[to], 'h2').focus({ preventScroll: true });
    };
    // The step slides out one way and in from the other, and back reverses it. Items inside rise in a stagger.
    const view = M.animateView(update, {
      type: 'spring',
      visualDuration: 0.5,
      bounce: 0.12,
    })
      .add('.step')
      .exit({ opacity: 0, transform: `translateX(${-dir * SHIFT}px)` }, { duration: 0.22 })
      .enter(
        {
          opacity: [0, 1],
          transform: [`translateX(${dir * SHIFT}px)`, 'translateX(0px)'],
        },
        { type: 'spring', visualDuration: 0.5, bounce: 0.1 },
      );
    // The product thumbnail is one element across steps: old and new share a layer and morph.
    if (hero) view.add(hero, '[data-hero]').class('hero').group(false);
    view
      .add('[data-rise]')
      .exit({ opacity: 0 }, { duration: 0.12 })
      .enter(
        { opacity: [0, 1], transform: ['translateY(18px)', 'translateY(0px)'] },
        {
          type: 'spring',
          visualDuration: 0.45,
          bounce: 0.15,
          delay: M.stagger(0.05, { startDelay: 0.12 }),
        },
      );
    // animateView resolves to controls (the d.ts says void); the tracker stops them on kill().
    live.slot('view:' + to).track(view as unknown as Parameters<ReturnType<typeof live.slot>['track']>[0]);
    busy = true;
    const clear = (): void => {
      busy = false;
      const n = pending;
      pending = null;
      if (n && !dead) run(n.to, n.during);
    };
    (view as unknown as PromiseLike<{ finished: PromiseLike<unknown> } | undefined>).then((c) => c?.finished).then(clear, clear);
    live.slot('bar:ind').layout(bar, () => markBar(to), SPRING);
  };

  const next = (): void => {
    const to = nextStep(state.step);
    if (to && to !== 'confirmed') go(to);
  };
  const back = (): void => {
    const to = prevStep(state.step);
    if (to && to !== 'confirmed') go(to);
  };

  const pay = (): void => {
    if (state.step !== 'payment') return;
    paid = true;
    state.orders += 1;
    go('confirmed');
    paid = false;
    stopCelebrate?.();
    stopCelebrate = live.after(0.5, p.confirmed.celebrate);
  };

  const again = (): void => {
    stopCelebrate?.();
    stopCelebrate = null;
    p.confirmed.cancel();
    go('cart', () => {
      state.delivery = 'standard';
      p.cart.reset();
      p.delivery.reset();
      p.payment.reset();
      p.confirmed.reset();
      p.summary.render();
    });
  };

  p.stage.addEventListener('click', (e) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'next') next();
    else if (act === 'back') back();
    else if (act === 'again') again();
  });
  bar.addEventListener('click', (e) => {
    const to = (e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go as StepName | undefined;
    if (!to || to === state.step) return;
    // Back to any earlier step; forward one step at a time. Payment is only finished with the Pay button.
    if (stepIndex(to) < stepIndex(state.step)) go(to);
    else if (stepIndex(to) === stepIndex(state.step) + 1) next();
  });

  markBar(state.step);
  refresh(state.step);
  p.stage.replaceChildren(p.steps[state.step]);
  p.stage.dataset.step = state.step;
  return {
    el: bar,
    go,
    sync: () => refresh(state.step),
    next,
    back,
    again,
    pay,
  };
}
