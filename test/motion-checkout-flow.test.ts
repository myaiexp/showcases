// The checkout-flow showcase logic: steps, totals, swipe, card fields, confetti
import { describe, expect, it } from 'vitest';
import { DELIVERY, FREE_OVER, PRODUCTS, SAMPLE_CARD, START_LINES } from '../packages/motion/examples/checkout-flow/data.ts';
import {
  STEPS,
  cardBrand,
  cardReady,
  caretAfter,
  clampQty,
  confettiSpec,
  cvcLength,
  direction,
  etaText,
  expiryValid,
  formatCardNumber,
  formatExpiry,
  formatMoney,
  itemCount,
  luhnValid,
  nextStep,
  numberGroups,
  orderNumber,
  prevStep,
  shippingCost,
  subtotal,
  swipeDecision,
} from '../packages/motion/examples/checkout-flow/logic.ts';

const price = (id: string): number => PRODUCTS[id as keyof typeof PRODUCTS].price;

describe('steps', () => {
  it('runs cart, delivery, payment, confirmed', () => {
    expect(STEPS).toEqual(['cart', 'delivery', 'payment', 'confirmed']);
    expect(nextStep('cart')).toBe('delivery');
    expect(nextStep('confirmed')).toBeNull();
    expect(prevStep('cart')).toBeNull();
    expect(prevStep('payment')).toBe('delivery');
  });
  it('direction is forward, back or none', () => {
    expect(direction('cart', 'payment')).toBe(1);
    expect(direction('confirmed', 'cart')).toBe(-1);
    expect(direction('delivery', 'delivery')).toBe(0);
  });
});

describe('totals', () => {
  it('sums the lines and counts the items', () => {
    expect(subtotal(START_LINES, price)).toBe(2 * 2400 + 6800 + 5200);
    expect(itemCount(START_LINES)).toBe(4);
    expect(subtotal([], price)).toBe(0);
  });
  it('clamps quantities to 1..max', () => {
    expect(clampQty(0, 9)).toBe(1);
    expect(clampQty(12, 9)).toBe(9);
    expect(clampQty(3.4, 9)).toBe(3);
  });
  it('standard shipping is free from the threshold; others are not', () => {
    const [standard, express, pickup] = DELIVERY;
    expect(shippingCost(standard!, FREE_OVER - 1, FREE_OVER)).toBe(standard!.price);
    expect(shippingCost(standard!, FREE_OVER, FREE_OVER)).toBe(0);
    expect(shippingCost(express!, 99999, FREE_OVER)).toBe(express!.price);
    expect(shippingCost(pickup!, 100, FREE_OVER)).toBe(0);
    expect(shippingCost(express!, 0, FREE_OVER)).toBe(0);
  });
  it('formats cents as dollars with grouping', () => {
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(490)).toBe('$4.90');
    expect(formatMoney(123456)).toBe('$1,234.56');
    expect(formatMoney(-250)).toBe('-$2.50');
  });
});

describe('swipe to remove', () => {
  it('removes past the distance, or on a flick after a short pull', () => {
    expect(swipeDecision(-120, 0)).toBe('remove');
    expect(swipeDecision(-40, -900)).toBe('remove');
    expect(swipeDecision(-40, -100)).toBe('stay');
    expect(swipeDecision(-10, -2000)).toBe('stay');
    expect(swipeDecision(60, -900)).toBe('stay');
  });
});

describe('card number', () => {
  it('picks the brand from the prefix', () => {
    expect(cardBrand('4111')).toBe('visa');
    expect(cardBrand('5105')).toBe('mastercard');
    expect(cardBrand('2221')).toBe('mastercard');
    expect(cardBrand('3782')).toBe('amex');
    expect(cardBrand('6011')).toBe('discover');
    expect(cardBrand('9')).toBe('unknown');
    expect(cardBrand('')).toBe('unknown');
  });
  it('groups 4-4-4-4, and 4-6-5 for amex', () => {
    expect(formatCardNumber('41111111 1111 11')).toBe('4111 1111 1111 11');
    expect(formatCardNumber('4111111111111111999')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
    expect(formatCardNumber('')).toBe('');
  });
  it('shows the groups padded with bullets', () => {
    expect(numberGroups('41')).toEqual(['41\u2022\u2022', '\u2022\u2022\u2022\u2022', '\u2022\u2022\u2022\u2022', '\u2022\u2022\u2022\u2022']);
    expect(numberGroups('378282246310005')).toEqual(['3782', '822463', '10005', '']);
  });
  it('keeps the caret by the same digit', () => {
    expect(caretAfter('4111 1111', 4)).toBe(4);
    expect(caretAfter('4111 1111', 5)).toBe(6);
    expect(caretAfter('4111 1111', 0)).toBe(0);
    expect(caretAfter('4111', 9)).toBe(4);
  });
  it('checks the Luhn digit', () => {
    expect(luhnValid(SAMPLE_CARD.number)).toBe(true);
    expect(luhnValid('4111 1111 1111 1112')).toBe(false);
    expect(luhnValid('1234')).toBe(false);
  });
});

describe('expiry and cvc', () => {
  it('formats MM/YY as you type', () => {
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('4')).toBe('04');
    expect(formatExpiry('123')).toBe('12/3');
    expect(formatExpiry('1239')).toBe('12/39');
    expect(formatExpiry('13')).toBe('1');
    expect(formatExpiry('00')).toBe('0');
    expect(formatExpiry('12/399')).toBe('12/39');
  });
  it('accepts a real month that has not ended', () => {
    const now = new Date(2026, 11, 19);
    expect(expiryValid('12/26', now)).toBe(true);
    expect(expiryValid('11/26', now)).toBe(false);
    expect(expiryValid('01/27', now)).toBe(true);
    expect(expiryValid('13/30', now)).toBe(false);
    expect(expiryValid('1/30', now)).toBe(false);
  });
  it('amex has a four digit CVC', () => {
    expect(cvcLength('amex')).toBe(4);
    expect(cvcLength('visa')).toBe(3);
  });
  it('the sample card is ready and an empty one is not', () => {
    const now = new Date(2026, 11, 19);
    expect(cardReady(SAMPLE_CARD, now)).toBe(true);
    expect(cardReady({ ...SAMPLE_CARD, cvc: '12' }, now)).toBe(false);
    expect(cardReady({ ...SAMPLE_CARD, name: ' ' }, now)).toBe(false);
    expect(cardReady({ name: '', number: '', expiry: '', cvc: '' }, now)).toBe(false);
  });
});

describe('confirmation', () => {
  it('writes delivery windows from the order date', () => {
    const now = new Date(2026, 11, 19);
    expect(etaText(now, 1, 1)).toBe('Sun 20 Dec');
    expect(etaText(now, 4, 6)).toBe('Wed 23 Dec to Fri 25 Dec');
    expect(etaText(now, 14, 14)).toBe('Sat 2 Jan');
  });
  it('order numbers are stable per seed and look like FW-12345', () => {
    expect(orderNumber(1)).toBe(orderNumber(1));
    expect(orderNumber(1)).not.toBe(orderNumber(2));
    expect(orderNumber(3)).toMatch(/^FW-\d{5}$/);
  });
});

describe('confetti', () => {
  const specs = Array.from({ length: 34 }, (_, i) => confettiSpec(i, 34, 6, 500, 300));
  it('is deterministic', () => {
    expect(confettiSpec(5, 34, 6, 500, 300)).toEqual(specs[5]);
  });
  it('spreads both ways and always falls', () => {
    expect(specs.some((s) => s.dx < -50)).toBe(true);
    expect(specs.some((s) => s.dx > 50)).toBe(true);
    expect(specs.every((s) => s.dy > 100)).toBe(true);
  });
  it('picks valid colours and sizes', () => {
    for (const s of specs) {
      expect(s.tone).toBeGreaterThanOrEqual(0);
      expect(s.tone).toBeLessThan(6);
      expect(s.w).toBeGreaterThanOrEqual(5);
      expect(s.h).toBeGreaterThanOrEqual(8);
    }
  });
});
