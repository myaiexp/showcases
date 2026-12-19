// Checkout flow: a four-step shop checkout built on animateView
import type { Mount } from '@/types.ts';
import { motionFrame, type MotionFrame } from '../../shared/frame.ts';
import { createLive } from '../../shared/live.ts';
import { createCart } from './cart.ts';
import { createConfetti } from './confetti.ts';
import { createConfirmed } from './confirmed.ts';
import { START_LINES } from './data.ts';
import { createDelivery } from './delivery.ts';
import { q, qa, type Env, type State } from './env.ts';
import { createFlow } from './flow.ts';
import { FRAME_CSS } from './frame-css.ts';
import { createPayment } from './payment.ts';
import { buildSteps } from './steps.ts';
import { createSummary } from './summary.ts';
import './style.css';

const mount: Mount = async (el, { preview, signal }) => {
  const host = document.createElement('div');
  host.className = 'cf-host';
  el.append(host);

  // animateView snapshots a whole document, so the piece lives in an iframe with its own Motion (shared/frame.ts).
  let frame: MotionFrame;
  try {
    frame = await motionFrame(host, { css: FRAME_CSS, signal });
  } catch (err) {
    // Unmounted while loading: motionFrame already removed the iframe.
    if (signal.aborted) return () => host.remove();
    host.remove();
    throw err;
  }
  if (signal.aborted) {
    frame.iframe.remove();
    return () => host.remove();
  }

  const { iframe, doc, Motion: M } = frame;
  iframe.title = 'Fernwood Goods checkout: bag, delivery, payment and confirmation';
  if (preview) {
    iframe.inert = true;
    iframe.tabIndex = -1;
    iframe.style.pointerEvents = 'none';
  }

  const live = createLive(M);
  const scope = M.scopeMotion(doc.body);
  try {
    const state: State = {
      step: 'cart',
      lines: START_LINES.map((l) => ({ ...l })),
      delivery: 'standard',
      orders: 0,
    };
    const env: Env = {
      M,
      doc,
      live,
      scope,
      state,
      preview,
      changed: () => undefined,
    };

    doc.body.innerHTML = `<div class="co${preview ? ' is-card' : ''}">
    <header class="top"><div class="brand">Fernwood<span>Goods</span></div></header>
    <div class="main"><main class="stage"></main></div>
    <div class="confetti" aria-hidden="true"></div>
  </div>`;
    const root = q(doc, '.co');
    if (preview) root.inert = true;
    const steps = buildSteps(doc, new Date());
    const summary = createSummary(env);
    const cart = createCart(env, steps.cart);
    const delivery = createDelivery(env, steps.delivery);
    const payment = createPayment(env, steps.payment, () => flow.pay());
    const confetti = createConfetti(env, q(root, '.confetti'));
    const confirmed = createConfirmed(env, steps.confirmed, confetti);
    const stage = q(root, '.stage');
    const flow = createFlow(env, {
      stage,
      steps,
      cart,
      delivery,
      payment,
      confirmed,
      summary,
    });
    q(root, '.top').append(flow.el);
    q(root, '.main').prepend(summary.el);
    env.changed = () => {
      summary.render();
      flow.sync();
    };
    env.changed();

    // Buttons dip under a press (press.md); it also makes every one of them keyboard-pressable.
    scope.run(() => {
      if (preview) return;
      for (const [name, step] of Object.entries(steps)) {
        for (const btn of qa(step, '.cta, .ghost, .opt, .link')) {
          const key = 'btn:' + name + ':' + (btn.dataset.act ?? btn.dataset.opt);
          M.press(btn, () => {
            live.slot(key).animate(btn, { scale: 0.96 }, { type: 'spring', visualDuration: 0.15, bounce: 0.2 });
            return () => live.slot(key).animate(btn, { scale: 1 }, { type: 'spring', visualDuration: 0.35, bounce: 0.4 });
          });
        }
      }
    });

    if (preview) {
      // The card plays the checkout through the piece's own actions: no pointer, no keys.
      const none = (): void => undefined;
      const script = [
        () => cart.bump('mug', 1),
        () => cart.remove('lamp'),
        () => flow.next(),
        () => delivery.pick('express'),
        () => flow.next(),
        () => payment.sample(),
        () => payment.flip(true),
        () => payment.flip(false),
        () => flow.pay(),
        none,
        none,
        () => flow.again(),
        none,
      ];
      let n = 0;
      live.every(1.5, () => script[n++ % script.length]!());
    }
  } catch (err) {
    live.kill();
    scope.cancel();
    iframe.remove();
    throw err;
  }

  let done = false;
  return () => {
    if (done) return;
    done = true;
    live.kill();
    scope.cancel();
    iframe.remove();
    host.remove();
  };
};

export default mount;
