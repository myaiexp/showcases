// The payment step: a card preview that fills as you type and flips on the CVC
import { BRAND_MARKS } from './art.ts';
import { SAMPLE_CARD } from './data.ts';
import { SPRING, q, qa, type Env } from './env.ts';
import { cardBrand, cardReady, caretAfter, cvcLength, digitsOf, formatCardNumber, formatExpiry, formatMoney, numberGroups, type Brand, type CardFields } from './logic.ts';

export interface Payment {
  /** Turns the card over (true) to show the CVC, or back to the front. */
  flip(back: boolean): void;
  /** Fills every field with the sample card and lets the number settle in group by group. */
  sample(): void;
  /** Empty fields, card face up. */
  reset(): void;
  fields(): CardFields;
  brand(): Brand;
  /** The Pay button's label follows the order total. */
  setTotal(cents: number): void;
}

export function createPayment(env: Env, step: HTMLElement, onPay: () => void): Payment {
  const { M, live } = env;
  const input = (name: string): HTMLInputElement => q<HTMLInputElement>(step, 'input[name="' + name + '"]');
  const [name, number, expiry, cvc] = [input('name'), input('number'), input('expiry'), input('cvc')] as const;
  const inner = q(step, '.card-inner');
  const scene = q(step, '.card-scene');
  const groups = qa(step, '.num span');
  const pay = q<HTMLButtonElement>(step, '[data-act="pay"]');
  const mark = q(step, '.mark');
  let brand: Brand = 'unknown';
  let total = 0;
  let shownGroups: string[] = [];

  const fields = (): CardFields => ({ name: name.value, number: number.value, expiry: expiry.value, cvc: cvc.value });

  // Writes the typed values onto the card and decides whether Pay is enabled.
  const sync = (): void => {
    const f = fields();
    const next = numberGroups(f.number);
    next.forEach((g, i) => {
      groups[i]!.textContent = g;
      groups[i]!.hidden = !g;
      // A group that just changed pops in; the others stay put.
      if (g !== shownGroups[i] && !env.preview) live.slot('card:g' + i).animate(groups[i]!, { y: [-5, 0], opacity: [0.4, 1] }, { duration: 0.18 });
    });
    shownGroups = next;
    q(step, '.holder').textContent = f.name.trim() ? f.name.trim().toUpperCase() : 'YOUR NAME';
    q(step, '.exp').textContent = f.expiry || 'MM/YY';
    q(step, '.cvc-out').textContent = f.cvc.padEnd(cvcLength(brand), '\u2022');
    const b = cardBrand(f.number);
    if (b !== brand) {
      brand = b;
      inner.dataset.brand = b;
      mark.innerHTML = BRAND_MARKS[b]!;
      live.slot('card:mark').animate(mark, { scale: [0.7, 1], opacity: [0, 1] }, SPRING);
    }
    cvc.maxLength = cvcLength(brand);
    const ready = cardReady(f, new Date());
    pay.disabled = !ready;
    pay.setAttribute('aria-disabled', String(!ready));
  };

  /** Formats one input in place and keeps the caret beside the same digit. */
  const format = (el: HTMLInputElement, fn: (v: string) => string): void => {
    const caret = el.selectionStart ?? el.value.length;
    const digitsBefore = digitsOf(el.value.slice(0, caret)).length;
    const next = fn(el.value);
    if (next === el.value) return;
    el.value = next;
    const at = caretAfter(next, digitsBefore);
    el.setSelectionRange(at, at);
  };

  const flip = (back: boolean): void => {
    live.slot('card:flip').animate(inner, { rotateY: back ? 180 : 0 }, { type: 'spring', visualDuration: 0.7, bounce: 0.25 });
    live.slot('card:lift').animate(scene, { scale: [1, 1.05, 1] }, { duration: 0.6, ease: 'easeInOut' });
  };

  number.addEventListener('input', () => {
    format(number, formatCardNumber);
    sync();
  });
  expiry.addEventListener('input', () => {
    format(expiry, formatExpiry);
    sync();
  });
  cvc.addEventListener('input', () => {
    cvc.value = digitsOf(cvc.value).slice(0, cvcLength(brand));
    sync();
  });
  name.addEventListener('input', sync);
  cvc.addEventListener('focus', () => flip(true));
  cvc.addEventListener('blur', () => flip(false));
  step.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pay.disabled) onPay();
    else live.slot('card:shake').animate(scene, { x: [0, -9, 9, -5, 0] }, { duration: 0.35 });
  });
  q(step, '[data-act="sample"]').addEventListener('click', () => payment.sample());

  const payment: Payment = {
    flip,
    fields,
    brand: () => brand,
    sample() {
      name.value = SAMPLE_CARD.name;
      number.value = formatCardNumber(SAMPLE_CARD.number);
      expiry.value = SAMPLE_CARD.expiry;
      cvc.value = SAMPLE_CARD.cvc;
      sync();
      // The digits settle in from the left, one group after another.
      live.slot('card:fill').animate(groups, { y: [-9, 0], opacity: [0, 1] }, { type: 'spring', visualDuration: 0.4, bounce: 0.25, delay: M.stagger(0.08) });
    },
    reset() {
      for (const el of [name, number, expiry, cvc]) el.value = '';
      sync();
      live.slot('card:flip').animate(inner, { rotateY: 0 }, { duration: 0 });
    },
    setTotal(cents) {
      total = cents;
      pay.textContent = 'Pay ' + formatMoney(total);
    },
  };
  sync();
  return payment;
}
