// Pure checkout logic: steps, totals, swipe, card formatting and checks

export type StepName = 'cart' | 'delivery' | 'payment' | 'confirmed';
export const STEPS: readonly StepName[] = ['cart', 'delivery', 'payment', 'confirmed'];

export interface Line {
  id: string;
  qty: number;
}

export const stepIndex = (s: StepName): number => STEPS.indexOf(s);

/** 1 when moving forward, -1 when moving back, 0 when staying. */
export function direction(from: StepName, to: StepName): 1 | -1 | 0 {
  return Math.sign(stepIndex(to) - stepIndex(from)) as 1 | -1 | 0;
}

export const nextStep = (s: StepName): StepName | null => STEPS[stepIndex(s) + 1] ?? null;
export const prevStep = (s: StepName): StepName | null => STEPS[stepIndex(s) - 1] ?? null;

export const clampQty = (q: number, max: number): number => Math.min(max, Math.max(1, Math.round(q)));

// ---- money

export const subtotal = (lines: readonly Line[], price: (id: string) => number): number =>
  lines.reduce((sum, l) => sum + price(l.id) * l.qty, 0);

export const itemCount = (lines: readonly Line[]): number => lines.reduce((n, l) => n + l.qty, 0);

/** Shipping in cents: the standard option is free from `freeOver` up; an empty bag ships nothing. */
export function shippingCost(option: { id: string; price: number }, sub: number, freeOver: number): number {
  if (sub === 0) return 0;
  return option.id === 'standard' && sub >= freeOver ? 0 : option.price;
}

export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return sign + '$' + whole + '.' + String(abs % 100).padStart(2, '0');
}

// ---- swipe to remove

export const SWIPE_DISTANCE = 96;
export const SWIPE_VELOCITY = 600;

/** Remove when the row went far enough left, or was flicked left after a short pull. */
export function swipeDecision(offsetX: number, velocityX: number): 'remove' | 'stay' {
  if (offsetX <= -SWIPE_DISTANCE) return 'remove';
  return offsetX <= -24 && velocityX <= -SWIPE_VELOCITY ? 'remove' : 'stay';
}

// ---- card fields

export type Brand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export const digitsOf = (s: string): string => s.replace(/\D/g, '');

export function cardBrand(number: string): Brand {
  const d = digitsOf(number);
  if (/^3[47]/.test(d)) return 'amex';
  if (/^4/.test(d)) return 'visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(d)) return 'mastercard';
  if (/^(6011|65|64[4-9])/.test(d)) return 'discover';
  return 'unknown';
}

/** Digits per group, as printed on the card. The last entry may be 0 (unused). */
export const cardGroups = (brand: Brand): number[] => (brand === 'amex' ? [4, 6, 5, 0] : [4, 4, 4, 4]);
export const cardLength = (brand: Brand): number => cardGroups(brand).reduce((a, b) => a + b, 0);
export const cvcLength = (brand: Brand): number => (brand === 'amex' ? 4 : 3);

/** Groups a typed number by brand: "4111111111" becomes "4111 1111 11". */
export function formatCardNumber(raw: string): string {
  const brand = cardBrand(raw);
  const d = digitsOf(raw).slice(0, cardLength(brand));
  const out: string[] = [];
  let at = 0;
  for (const g of cardGroups(brand)) {
    if (!g || at >= d.length) break;
    out.push(d.slice(at, at + g));
    at += g;
  }
  return out.join(' ');
}

/** The number as the card shows it: one string per group, padded with bullets. */
export function numberGroups(raw: string): string[] {
  const d = digitsOf(raw);
  let at = 0;
  return cardGroups(cardBrand(d)).map((g) => {
    const part = d.slice(at, at + g);
    at += g;
    return part.padEnd(g, '\u2022');
  });
}

/** MM/YY from whatever was typed; a first digit above 1 becomes 0x, and an impossible month loses its last digit. */
export function formatExpiry(raw: string): string {
  let d = digitsOf(raw).slice(0, 4);
  if (d && d[0]! > '1') d = '0' + d;
  while (d.length >= 2 && (Number(d.slice(0, 2)) === 0 || Number(d.slice(0, 2)) > 12)) d = d[0] + d.slice(2);
  d = d.slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
}

/** Where the caret goes in `formatted` so that `digitsBefore` digits stay to its left. */
export function caretAfter(formatted: string, digitsBefore: number): number {
  if (digitsBefore <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]!) && ++seen === digitsBefore) return i + 1;
  }
  return formatted.length;
}

export function luhnValid(number: string): boolean {
  const d = digitsOf(number);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** True when MM/YY is a real month that has not ended yet (a card is good through the end of its month). */
export function expiryValid(text: string, now: Date): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(text);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export interface CardFields {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

export function cardReady(f: CardFields, now: Date): boolean {
  const brand = cardBrand(f.number);
  return (
    f.name.trim().length >= 2 &&
    digitsOf(f.number).length === cardLength(brand) &&
    luhnValid(f.number) &&
    expiryValid(f.expiry, now) &&
    digitsOf(f.cvc).length === cvcLength(brand)
  );
}

// ---- confirmation

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Wed 23 Dec" or "Wed 23 Dec to Fri 25 Dec" for a delivery window counted in calendar days. */
export function etaText(now: Date, minDays: number, maxDays: number): string {
  const day = (n: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  };
  return minDays === maxDays ? day(minDays) : day(minDays) + ' to ' + day(maxDays);
}

/** An order number like FW-48213, from a seed so tests and replays agree. */
export function orderNumber(seed: number): string {
  return 'FW-' + String(10000 + ((Math.imul(seed + 7, 2654435761) >>> 0) % 90000));
}

// ---- confetti

export interface ConfettiSpec {
  dx: number;
  dy: number;
  rot: number;
  tone: number;
  w: number;
  h: number;
  strength: number;
  direction: 'cw' | 'ccw';
}

/** Piece `i` of `n`: where it lands relative to its start, how it spins, its colour index and size. Deterministic. */
export function confettiSpec(i: number, n: number, tones: number, spread: number, fall: number): ConfettiSpec {
  const r = (k: number): number => {
    const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const side = (i / Math.max(1, n - 1)) * 2 - 1;
  return {
    dx: (side * 0.55 + (r(1) - 0.5) * 0.9) * spread,
    dy: fall * (0.55 + r(2) * 0.6),
    rot: (r(3) - 0.5) * 900,
    tone: Math.floor(r(4) * tones),
    w: 5 + Math.floor(r(5) * 5),
    h: 8 + Math.floor(r(6) * 6),
    strength: 0.25 + r(7) * 0.55,
    direction: i % 2 === 0 ? 'cw' : 'ccw',
  };
}
