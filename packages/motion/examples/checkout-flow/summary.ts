// Order summary: counted totals, collapsible on narrow screens
import { ICONS } from './art.ts';
import { DELIVERY, FREE_OVER, PRODUCTS, type ProductId } from './data.ts';
import { SOFT, q, qa, type Env } from './env.ts';
import { formatMoney, itemCount, shippingCost, subtotal } from './logic.ts';

export interface Summary {
  el: HTMLElement;
  /** Re-reads the cart: lines are rewritten and the three totals count to their new values. */
  render(): void;
  /** Cents the customer pays now. */
  total(): number;
  shipping(): number;
  setOpen(open: boolean): void;
}

const money = (v: number): string => formatMoney(Math.round(v));
const shipText = (v: number): string => (Math.round(v) === 0 ? 'Free' : formatMoney(Math.round(v)));

export function createSummary(env: Env): Summary {
  const { doc, live, state } = env;
  const el = doc.createElement('aside');
  el.className = 'sum';
  el.innerHTML = `
    <button type="button" class="sum-toggle" aria-expanded="false" aria-controls="sum-body">
      <span>Order summary</span><b data-total></b><i class="chev">${ICONS.chevron}</i>
    </button>
    <div class="sum-body" id="sum-body">
      <ul class="sum-lines"></ul>
      <dl class="sum-rows">
        <div><dt>Subtotal</dt><dd data-num="sub"></dd></div>
        <div><dt>Shipping</dt><dd data-num="ship"></dd></div>
        <div class="grand"><dt>Total</dt><dd data-num="total"></dd></div>
      </dl>
      <p class="note">Free standard shipping over ${formatMoney(FREE_OVER)}.</p>
    </div>`;
  const body = q(el, '.sum-body');
  const toggle = q(el, '.sum-toggle');
  const chev = q(el, '.chev');
  const lines = q(el, '.sum-lines');
  let open = false;

  // What each number shows right now, so a new target counts from there and not from zero.
  const shown = new Map<string, number>();
  const targets: Record<string, { els: HTMLElement[]; fmt: (v: number) => string }> = {
    sub: { els: qa(el, '[data-num="sub"]'), fmt: money },
    ship: { els: qa(el, '[data-num="ship"]'), fmt: shipText },
    total: { els: [...qa(el, '[data-num="total"]'), q(el, '[data-total]')], fmt: money },
  };

  const count = (key: string, to: number): void => {
    const t = targets[key]!;
    const from = shown.get(key);
    const write = (v: number): void => {
      shown.set(key, v);
      for (const e of t.els) e.textContent = t.fmt(v);
    };
    if (from === undefined || from === to) return write(to);
    live.slot('num:' + key).animate(from, to, { duration: 0.55, ease: 'easeOut', onUpdate: write });
  };

  const current = (): { sub: number; ship: number; total: number } => {
    const sub = subtotal(state.lines, (id) => PRODUCTS[id as ProductId].price);
    const option = DELIVERY.find((d) => d.id === state.delivery)!;
    const ship = shippingCost(option, sub, FREE_OVER);
    return { sub, ship, total: sub + ship };
  };

  const fit = (): void => {
    // The collapsed bar's body: a measured height, so it opens and closes on a spring.
    live.slot('sum:h').animate(body, { height: open ? body.scrollHeight : 0 }, SOFT);
  };

  const setOpen = (next: boolean): void => {
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    live.slot('sum:chev').animate(chev, { rotate: open ? 180 : 0 }, SOFT);
    fit();
  };

  const render = (): void => {
    lines.innerHTML = state.lines
      .map((l) => {
        const p = PRODUCTS[l.id as ProductId];
        return `<li><span>${p.name}</span><i>&times;${l.qty}</i><b>${formatMoney(p.price * l.qty)}</b></li>`;
      })
      .join('');
    const { sub, ship, total } = current();
    count('sub', sub);
    count('ship', ship);
    count('total', total);
    toggle.setAttribute('aria-label', 'Order summary, ' + itemCount(state.lines) + ' items, total ' + formatMoney(total));
    if (open) fit();
  };

  toggle.addEventListener('click', () => setOpen(!open));
  render();
  return { el, render, setOpen, total: () => current().total, shipping: () => current().ship };
}
