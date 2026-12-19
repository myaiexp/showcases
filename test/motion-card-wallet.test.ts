// The card wallet's pure maths: stack order, fan from a drag, tilt, glare, card size, money
import { describe, expect, it } from 'vitest';
import {
  ASPECT,
  GAP_K,
  PEEK,
  TILT_MAX,
  aimAt,
  bringToFront,
  cardSize,
  cardY,
  cardZ,
  fanFromDrag,
  formatMoney,
  glareBackground,
  isTap,
  nextIndex,
  payOffset,
  settle,
  settleFan,
  shadeAt,
  slotOf,
} from '../packages/motion/examples/card-wallet/logic.ts';

describe('stack order', () => {
  it('brings the selected card to the front and keeps the rest in order', () => {
    expect(bringToFront(['a', 'b', 'c', 'd'], 'c')).toEqual(['c', 'a', 'b', 'd']);
    expect(bringToFront(['c', 'a', 'b', 'd'], 'd')).toEqual(['d', 'c', 'a', 'b']);
  });
  it('leaves the order alone for the front card or an unknown id', () => {
    expect(bringToFront(['a', 'b'], 'a')).toEqual(['a', 'b']);
    expect(bringToFront(['a', 'b'], 'z')).toEqual(['a', 'b']);
  });
  it('finds a card slot', () => expect(slotOf(['c', 'a', 'b'], 'b')).toBe(2));
  it('cycles an index', () => expect([nextIndex(0, 4), nextIndex(3, 4)]).toEqual([1, 0]));
});

describe('fan', () => {
  it('follows the drag from closed or open and stays within 0..1', () => {
    expect(fanFromDrag(0, 30, 60)).toBe(0.5);
    expect(fanFromDrag(0, -40, 60)).toBe(0);
    expect(fanFromDrag(0, 500, 60)).toBe(1);
    expect(fanFromDrag(1, -30, 60)).toBe(0.5);
  });
  it('settles open past halfway, or sooner with a downward flick', () => {
    expect(settleFan(0.6, 0, 60)).toBe(true);
    expect(settleFan(0.4, 0, 60)).toBe(false);
    expect(settleFan(0.4, 600, 60)).toBe(true);
    expect(settleFan(0.6, -600, 60)).toBe(false);
  });
  it('spreads cards by slot only as the fan opens', () => {
    expect(cardY(0, 1, 150)).toBe(0);
    expect(cardY(2, 0, 150)).toBe(2 * PEEK);
    expect(cardY(2, 1, 150)).toBeCloseTo(2 * 150 * GAP_K);
    expect(cardZ(3, 0)).toBeLessThan(cardZ(3, 1));
    expect(shadeAt(0.5, 1)).toBeLessThan(shadeAt(0.5, 0));
  });
});

describe('tilt and glare', () => {
  it('turns the face towards the pointer and clamps outside the card', () => {
    const a = aimAt(300, 100, 200, 100, 100, 60);
    expect(a.u).toBe(1);
    expect(a.rotateY).toBe(TILT_MAX);
    expect(a.rotateX).toBeCloseTo(0);
    const b = aimAt(200, 0, 200, 100, 100, 60);
    expect(b.v).toBe(-1);
    expect(b.rotateX).toBe(TILT_MAX);
    expect(aimAt(999, 999, 0, 0, 10, 10).u).toBe(1);
  });
  it('moves the glare towards the pointer and strengthens it off-centre', () => {
    const rest = glareBackground(0, 0);
    const right = glareBackground(0, TILT_MAX);
    expect(rest).toContain('at 50% 50%');
    expect(right).toContain('at 100% 50%');
    const alpha = (s: string): number => Number(/rgba\(255,255,255,([\d.]+)\)/.exec(s)![1]);
    expect(alpha(right)).toBeGreaterThan(alpha(rest));
  });
});

describe('sizes and paths', () => {
  it('fits the fanned deck in the stage height and keeps the card aspect', () => {
    const { cw, ch } = cardSize(500, 200);
    expect(ch * (1 + 3 * GAP_K)).toBeLessThanOrEqual(200 + 1);
    expect(cw / ch).toBeCloseTo(ASPECT, 1);
    expect(cardSize(200, 900).cw).toBeLessThanOrEqual(200 * 0.92);
    expect(cardSize(2000, 2000).cw).toBeLessThanOrEqual(380);
  });
  it('tells a tap from a drag', () => {
    expect(isTap(2, 3)).toBe(true);
    expect(isTap(0, 12)).toBe(false);
    expect(isTap(Number.NaN, 0)).toBe(false);
  });
  it('measures how far the card travels down to the terminal', () => expect(payOffset(500, 100, 150)).toBe(325));
});

describe('money', () => {
  it('formats cents', () => {
    expect(formatMoney(248650)).toBe('$2,486.50');
    expect(formatMoney(5)).toBe('$0.05');
    expect(formatMoney(100000000)).toBe('$1,000,000.00');
    expect(formatMoney(-480)).toBe('\u2212$4.80');
    expect(formatMoney(312000, true)).toBe('+$3,120.00');
    expect(formatMoney(-0.4)).toBe('$0.00');
  });
  it('takes a payment, topping the card up first when it is short', () => {
    expect(settle(1000, 480, 5000)).toEqual({ balance: 520, toppedUp: false });
    expect(settle(300, 480, 5000)).toEqual({ balance: 4820, toppedUp: true });
  });
});
