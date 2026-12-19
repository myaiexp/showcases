// The delivery step: options with one sliding selection indicator
import { DELIVERY, FREE_OVER, PRODUCTS, type DeliveryId, type ProductId } from './data.ts';
import { SPRING, q, qa, type Env } from './env.ts';
import { formatMoney, shippingCost, subtotal } from './logic.ts';

export interface Delivery {
  pick(id: DeliveryId): void;
  /** Rewrites the prices for the current bag. */
  refresh(): void;
  /** Back to the default option, instantly. */
  reset(): void;
}

export function createDelivery(env: Env, step: HTMLElement): Delivery {
  const { M, doc, live, state } = env;
  const opts = qa(step, '.opt');
  const group = q(step, '.opts');

  // One indicator element moves between options inside a layout update (data-layout, as layout-animations.md's
  // underline does). Its corner radius is a motion value, so the layout animation does not squash it.
  const sel = doc.createElement('i');
  sel.className = 'sel';
  sel.setAttribute('data-layout', '');
  const stopRadius = M.styleEffect(sel, { borderRadius: M.motionValue(16) });
  live.onDispose(stopRadius);

  const optOf = (id: DeliveryId): HTMLElement => opts.find((o) => o.dataset.opt === id)!;

  const mark = (id: DeliveryId): void => {
    state.delivery = id;
    for (const o of opts) o.setAttribute('aria-checked', String(o.dataset.opt === id));
    optOf(id).prepend(sel);
  };

  const refresh = (): void => {
    const sub = subtotal(state.lines, (id) => PRODUCTS[id as ProductId].price);
    for (const d of DELIVERY) {
      const cost = shippingCost(d, sub, FREE_OVER);
      q(step, '[data-cost="' + d.id + '"]').textContent = cost === 0 ? 'Free' : formatMoney(cost);
    }
  };

  const pick = (id: DeliveryId): void => {
    if (id === state.delivery) return;
    live.slot('delivery:sel').layout(group, () => mark(id), SPRING);
    env.changed();
  };

  group.addEventListener('click', (e) => {
    const o = (e.target as Element).closest<HTMLElement>('.opt');
    if (o) pick(o.dataset.opt as DeliveryId);
  });
  mark(state.delivery);
  refresh();
  return { pick, refresh, reset: () => mark('standard') };
}
