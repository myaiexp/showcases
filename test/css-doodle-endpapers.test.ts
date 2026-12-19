// Endpapers: the pure code builders, ink picking, layout and card steps
import { describe, expect, it } from 'vitest';
import {
  DROPS,
  INKS,
  MIX,
  PAPER,
  PHONE_ASPECT,
  SHEET_ASPECT,
  cardStep,
  clothCode,
  dishCode,
  initialState,
  layout,
  pickInk,
  raster,
  sheetCode,
} from '../packages/css-doodle/examples/endpapers/endpapers.ts';

describe('sheetCode', () => {
  const s = initialState();
  it('lets the drops fall in with time, capped at the chosen count', () => {
    const code = sheetCode(s, true);
    expect(code).toMatch(new RegExp(`drops: min\\(t \\* [\\d.]+, ${DROPS[s.drops]!.n}\\);`));
  });
  it('settles to a plain count with no time in it', () => {
    const code = sheetCode(s, false);
    expect(code).toContain(`drops: ${DROPS[s.drops]!.n};`);
    expect(code).not.toMatch(/\bt\b\s*\*/);
  });
  it('puts paper first, the two inks, then the @pigment mix', () => {
    const code = sheetCode({ ...s, inks: [0, 2], blend: true }, false);
    expect(code).toContain(`colors: ${PAPER}, ${INKS[0]!.color}, ${INKS[2]!.color}, @pigment(`);
    expect(code).toContain('@use: marble, pigment;');
  });
  it('drops the third ink when blending is off', () => {
    expect(sheetCode({ ...s, blend: false }, false)).not.toContain('@pigment(');
  });
  it('keeps parentheses balanced', () => {
    const code = sheetCode(s, true);
    expect(code.split('(').length).toBe(code.split(')').length);
  });
});

describe('pickInk', () => {
  it('replaces the older ink and ignores a picked one', () => {
    expect(pickInk([0, 2], 5)).toEqual([2, 5]);
    expect(pickInk([0, 2], 2)).toEqual([0, 2]);
  });
});

describe('dishCode and clothCode', () => {
  it('runs the dish from the first ink down to the last mix step', () => {
    const code = dishCode(initialState());
    expect(code).toContain('@grid: 5x1');
    expect(code).toContain(`$(${MIX[0]} - (@x - 1) * ${(MIX[0] - MIX[4]) / 4})%`);
  });
  it('lays the cloth as a three-by-three mesh', () => {
    const code = clothCode(initialState());
    expect(code).toContain('@mesh-gradient(');
    expect(code.split(',\n').length).toBe(3);
  });
});

describe('layout', () => {
  it('puts the panel beside a wide book and below a narrow one', () => {
    expect(layout(1200, 720, false).side).toBe(true);
    const phone = layout(390, 640, false);
    expect(phone.side).toBe(false);
    expect(phone.panel!.y).toBeGreaterThanOrEqual(phone.book.y + phone.book.h);
  });
  it('keeps the sheet at its aspect inside the book (taller on a phone)', () => {
    for (const [w, h, p] of [[1200, 720, false], [390, 640, false], [560, 320, true], [340, 320, true]] as const) {
      const l = layout(w, h, p);
      expect(l.sheet.w / l.sheet.h).toBeCloseTo(w < 760 && !p ? PHONE_ASPECT : SHEET_ASPECT, 2);
      expect(l.book.x).toBeGreaterThanOrEqual(0);
      expect(l.book.x + l.book.w).toBeLessThanOrEqual(w);
      expect(l.book.y + l.book.h).toBeLessThanOrEqual(h);
    }
  });
  it('has no panel in a card, and a smaller raster', () => {
    expect(layout(560, 320, true).panel).toBeNull();
    expect(raster(true).w).toBeLessThan(raster(false).w);
  });
});

describe('cardStep', () => {
  it('cycles looks with a new seed each pull', () => {
    expect(cardStep(1).seed).not.toBe(cardStep(2).seed);
    expect(cardStep(0).inks).toEqual(cardStep(4).inks);
  });
});
