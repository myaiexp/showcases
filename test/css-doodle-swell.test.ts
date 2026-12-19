// Swell: square-cell layout, the three plates' code and the ghost path
import { describe, expect, it } from 'vitest';
import { INKS, PLATES, fieldCode, ghostPath, layout, nextOf, seriesLine } from '../packages/css-doodle/examples/swell/poster.ts';

describe('swell layout', () => {
  it('keeps cells square and the field inside the stage, from phone to desktop', () => {
    for (const [w, h, p] of [[1200, 624, false], [390, 420, false], [390, 600, false], [560, 320, true], [340, 320, true]] as const) {
      const l = layout(w, h, p);
      expect(l.fieldW).toBeCloseTo(l.cols * l.cell);
      expect(l.fieldH).toBeCloseTo(l.rows * l.cell);
      expect(l.left).toBeGreaterThanOrEqual(0);
      expect(l.left + l.fieldW).toBeLessThanOrEqual(w + 0.001);
      expect(l.top).toBeGreaterThanOrEqual(0);
      expect(l.top + l.fieldH).toBeLessThanOrEqual(l.frameTop + l.frameH - l.inset + 0.001);
      expect(l.frameTop + l.frameH).toBeLessThanOrEqual(h - l.band + 0.001);
    }
  });

  it('bounds the cell count so the per-cell pointer math stays smooth', () => {
    const l = layout(1200, 624, false);
    expect(l.cols * l.rows).toBeGreaterThan(600);
    expect(l.cols * l.rows).toBeLessThan(1000);
    expect(layout(560, 320, true).cols * layout(560, 320, true).rows).toBeLessThan(450);
    expect(layout(390, 660, false).cols).toBeLessThan(20);
  });
});

describe('swell plates', () => {
  it('writes a distinct doodle per plate and ink, all driven by @udx and @t', () => {
    const codes = PLATES.map((p) => fieldCode(p, INKS[0]!, 20, 9));
    expect(new Set(codes).size).toBe(3);
    for (const c of codes) {
      expect(c).toContain('@grid: 20x9 / 100%;');
      expect(c).toMatch(/@udx/);
      expect(c).toMatch(/@t/);
      expect(c.match(/\(/g)?.length).toBe(c.match(/\)/g)?.length);
    }
    expect(fieldCode('discs', INKS[1]!, 20, 9)).toContain(INKS[1]!.hex);
  });

  it('names the plate and counts the elements', () => {
    expect(seriesLine('bars', 10, 5)).toBe('Plate II / Bars / 50 elements');
    expect(nextOf(PLATES, 'chevrons')).toBe('discs');
  });

  it('keeps the ghost pointer inside the field', () => {
    for (let t = 0; t < 300; t += 0.37) {
      const [x, y] = ghostPath(t);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
  });
});
