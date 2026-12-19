// The four step pages as DOM, built once: cart, delivery, payment, confirmed
import { ICONS, BRAND_MARKS } from './art.ts';
import { DELIVERY } from './data.ts';
import { etaText, type StepName } from './logic.ts';

export type StepEls = Record<StepName, HTMLElement>;

const DELIVERY_ICON: Record<string, string> = {
  standard: ICONS.truck,
  express: ICONS.bolt,
  pickup: ICONS.store,
};

const cartHtml = `
  <header class="head"><div><h2>Your bag</h2><p class="sub" data-bind="count"></p></div></header>
  <ul class="rows"></ul>
  <div class="empty" hidden><p>Your bag is empty.</p><button type="button" class="ghost" data-act="restore">Put the items back</button></div>
  <footer class="foot"><span class="tip">Swipe a row left to remove it</span><button type="button" class="cta" data-act="next">Continue to delivery</button></footer>`;

const deliveryHtml = (now: Date): string => `
  <header class="head lead"><span class="thumb" data-hero></span><div><h2>How should it arrive?</h2><p class="sub" data-bind="count"></p></div></header>
  <div class="opts" role="radiogroup" aria-label="Delivery method">
    ${DELIVERY.map(
      (d) => `<button type="button" class="opt" role="radio" aria-checked="false" data-opt="${d.id}" data-rise>
        <span class="ico">${DELIVERY_ICON[d.id]}</span>
        <span class="txt"><b>${d.name}</b><small>${d.blurb}</small></span>
        <span class="when">${etaText(now, d.minDays, d.maxDays)}</span>
        <span class="cost" data-cost="${d.id}"></span></button>`,
    ).join('')}
  </div>
  <footer class="foot"><button type="button" class="ghost" data-act="back">${ICONS.back}Back</button><button type="button" class="cta" data-act="next">Continue to payment</button></footer>`;

const paymentHtml = `
  <header class="head lead"><span class="thumb" data-hero></span><div><h2>Payment</h2><p class="sub">A demo: no card is read and nothing is charged.</p></div></header>
  <div class="pay">
    <div class="card-wrap" data-rise>
      <div class="card-scene"><div class="card-inner" data-brand="unknown">
        <div class="face front">
          <div class="mark">${BRAND_MARKS.unknown}</div><div class="chip"></div>
          <div class="num" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <div class="meta"><span class="holder">YOUR NAME</span><span class="exp">MM/YY</span></div>
        </div>
        <div class="face back"><div class="stripe"></div><div class="sig"><span>${ICONS.lock}</span><b class="cvc-out">•••</b></div></div>
      </div></div>
      <button type="button" class="link" data-act="sample">Use a sample card</button>
    </div>
    <div class="fields">
      <label data-rise><span>Name on card</span><input name="name" autocomplete="cc-name" placeholder="Ada Merelli" maxlength="26"></label>
      <label data-rise><span>Card number</span><input name="number" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" maxlength="19"></label>
      <div class="two">
        <label data-rise><span>Expiry</span><input name="expiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5"></label>
        <label data-rise><span>CVC</span><input name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4"></label>
      </div>
    </div>
  </div>
  <footer class="foot"><button type="button" class="ghost" data-act="back">${ICONS.back}Back</button><button type="submit" class="cta" data-act="pay" disabled>Pay</button></footer>`;

const confirmedHtml = `
  <div class="done">
    <div class="badge"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle class="ring" pathLength="1" cx="32" cy="32" r="28" stroke-width="4"/><path class="tick" pathLength="1" d="M20 33l8.5 8.5L45 23" stroke-width="5"/></svg></div>
    <div><h2>Order confirmed</h2><p class="sub" data-bind="order"></p></div>
  </div>
  <div class="receipt" data-rise>
    <span class="thumb" data-hero></span>
    <dl>
      <div><dt>Items</dt><dd data-bind="items"></dd></div>
      <div><dt>Delivery</dt><dd data-bind="ship"></dd></div>
      <div><dt>Arrives</dt><dd data-bind="eta"></dd></div>
      <div><dt>Paid</dt><dd data-bind="paid"></dd></div>
    </dl>
  </div>
  <footer class="foot"><span class="tip">Thank you for shopping at Fernwood Goods.</span><button type="button" class="cta" data-act="again">Shop again</button></footer>`;

/** Builds the four step elements. Each is a `.step` so animateView can name and move it as a layer. */
export function buildSteps(doc: Document, now: Date): StepEls {
  const make = (name: StepName, tag: string, html: string, label: string): HTMLElement => {
    const e = doc.createElement(tag);
    e.className = 'step';
    e.dataset.step = name;
    e.setAttribute('aria-label', label);
    e.innerHTML = html;
    e.querySelector('h2')?.setAttribute('tabindex', '-1');
    if (tag === 'form') e.setAttribute('novalidate', '');
    return e;
  };
  return {
    cart: make('cart', 'section', cartHtml, 'Your bag'),
    delivery: make('delivery', 'section', deliveryHtml(now), 'Delivery'),
    payment: make('payment', 'form', paymentHtml, 'Payment'),
    confirmed: make('confirmed', 'section', confirmedHtml, 'Order confirmed'),
  };
}
