// Pointer Rope: the body outline is symmetric about its spine, ends at the tail and survives a bunched-up chain
import { describe, expect, it } from 'vitest';
import { heading, makeFrame, outlinePath, shape, spinePath } from '../packages/animejs/examples/pointer-rope/body.ts';
import { POINTS, SPECIES } from '../packages/animejs/examples/pointer-rope/species.ts';

const glow = Array.from({ length: POINTS }, () => ({ v: 0 }));

describe.each(SPECIES)('$name', ({ look }) => {
  it('is as wide on the left of its spine as on the right, and closes to nothing at the tail', () => {
    const f = makeFrame();
    shape(Array.from({ length: POINTS }, (_, i) => ({ x: 300 - i * 9, y: 80 + i * 4 })), glow, look, 1.3, 1, f);
    for (let i = 0; i < POINTS; i++) {
      expect((f.lx[i]! + f.rx[i]!) / 2).toBeCloseTo(f.sx[i]!, 9);
      expect((f.ly[i]! + f.ry[i]!) / 2).toBeCloseTo(f.sy[i]!, 9);
      expect(Math.hypot(f.lx[i]! - f.rx[i]!, f.ly[i]! - f.ry[i]!)).toBeCloseTo(2 * f.half[i]!, 9);
      if (i < look.len) expect(f.half[i]).toBeGreaterThan(0);
      else expect(f.half[i]).toBe(0);
    }
  });

  it('heads where the chain is going', () => {
    const f = makeFrame();
    shape(Array.from({ length: POINTS }, (_, i) => ({ x: 300 - i * 10, y: 50 })), glow, { ...look, wave: 0 }, 0, 1, f);
    expect(heading(f).x).toBeCloseTo(1, 9);
    expect(heading(f).y).toBeCloseTo(0, 9);
  });

  it('draws finite paths when every point sits in one spot', () => {
    const f = makeFrame();
    shape(Array.from({ length: POINTS }, () => ({ x: 10, y: 10 })), glow, look, 0.4, 1, f);
    for (const d of [outlinePath(f), spinePath(f)]) expect(d).not.toMatch(/NaN|Infinity/);
  });
});
