// Halftone press: the pure code builders, layout and card steps
import { describe, expect, it } from 'vitest';
import {
  INK_SETS,
  MISREG,
  SCREENS,
  cardStep,
  layout,
  lightFromPointer,
  posterSvg,
  pressCode,
  type PressState,
} from '../packages/css-doodle/examples/halftone-press/halftone.ts';

const base: PressState = { ink: 0, screen: 1, misreg: 1, light: [0.3, 0.7], w: 480, h: 640 };

describe('pressCode', () => {
  it('builds one texture and three plates', () => {
    const code = pressCode(base);
    expect(code).toContain('@pattern(');
    expect(code).toContain('texture0 {');
    expect(code.match(/texture\(texture0/g)).toHaveLength(3);
    expect(code.match(/col: col \* mix/g)).toHaveLength(3);
    expect(code).toContain(INK_SETS[0]!.paper);
    for (const ink of INK_SETS[0]!.inks) expect(code).toContain(ink);
  });
  it('uses the screen size in dots, not the chip index', () => {
    expect(pressCode(base)).toContain(`* ${SCREENS[1]!.dots};`);
    expect(pressCode({ ...base, screen: 2 })).toContain(`* ${SCREENS[2]!.dots};`);
  });
  it('locked-in registration has zero offsets, sloppy has some', () => {
    expect(pressCode({ ...base, misreg: 0 })).toContain('pos - vec2(0, 0)');
    expect(pressCode({ ...base, misreg: 2 })).not.toContain('pos - vec2(0, 0)');
    expect(MISREG[2]!.slip).toBeGreaterThan(MISREG[1]!.slip);
  });
  it('puts the light position into the expression', () => {
    expect(pressCode({ ...base, light: [0.25, 0.5] })).toContain('gl: vec2(0.25, 0.5)');
  });
  it('keeps parentheses balanced', () => {
    const code = pressCode(base);
    expect(code.split('(').length).toBe(code.split(')').length);
  });
});

describe('posterSvg', () => {
  it('draws the type as text upright in a 300x400 box', () => {
    const svg = posterSvg();
    expect(svg).toContain('viewBox="0 0 300 400"');
    expect(svg).toContain('>LOW<');
    expect(svg).toContain('>TIDE<');
  });
});

describe('layout', () => {
  it('fits a 3:4 poster inside the stage and puts the panel beside it when wide', () => {
    const l = layout(1200, 720, false);
    expect(l.side).toBe(true);
    expect(l.poster.h).toBeLessThanOrEqual(720);
    expect(Math.abs(l.poster.w / l.poster.h - 0.75)).toBeLessThan(0.01);
  });
  it('stacks the panel under the poster on a phone', () => {
    const l = layout(390, 640, false);
    expect(l.side).toBe(false);
    expect(l.poster.y + l.poster.h).toBeLessThanOrEqual(640 - 150);
    expect(l.poster.w).toBeLessThanOrEqual(390);
  });
  it('lets the card poster fill the card height', () => {
    const l = layout(560, 320, true);
    expect(l.poster.h).toBeGreaterThan(280);
  });
});

describe('cardStep and lightFromPointer', () => {
  it('cycles through every ink set', () => {
    const seen = new Set(Array.from({ length: INK_SETS.length }, (_, n) => cardStep(n).ink));
    expect(seen.size).toBe(INK_SETS.length);
  });
  it('keeps card lights inside the poster', () => {
    for (let n = 0; n < 12; n++) {
      const [x, y] = cardStep(n).light;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(1);
    }
  });
  it('maps a pointer to uv with y up and clamps', () => {
    const box = { left: 100, top: 50, width: 200, height: 400 };
    expect(lightFromPointer(100, 50, box)).toEqual([0, 1]);
    expect(lightFromPointer(300, 450, box)).toEqual([1, 0]);
    expect(lightFromPointer(0, 9999, box)).toEqual([0, 0]);
  });
});
