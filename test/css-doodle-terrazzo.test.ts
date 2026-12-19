// Terrazzo's pure logic: chip counts by area, layer code, brass inlay, the pour timing
import { describe, expect, it } from 'vitest';
import { MIXES, POUR_TOTAL, chipCode, inlayCode, plan, pourState, sheenCode, slurryClip, strips } from '../packages/css-doodle/examples/terrazzo/slab.ts';

describe('terrazzo', () => {
  it('bounds chip counts, lighter on a card, growing with area', () => {
    const card = plan(560, 320, true);
    const big = plan(1200, 720, false);
    const small = plan(390, 500, false);
    for (const p of [...card, ...big, ...small]) expect(p.count).toBeGreaterThanOrEqual(8);
    expect(card.reduce((n, p) => n + p.count, 0)).toBeLessThan(big.reduce((n, p) => n + p.count, 0));
    expect(small.reduce((n, p) => n + p.count, 0)).toBeLessThan(big.reduce((n, p) => n + p.count, 0));
    expect(Math.max(...plan(4000, 3000, false).map((p) => p.count))).toBeLessThanOrEqual(700);
  });

  it('writes scatter, noise outline and stones into every layer', () => {
    for (const mix of MIXES) {
      for (const p of plan(800, 500, false)) {
        const code = chipCode(mix, p, 3, 800, 500);
        expect(code).toContain('@plot.scatter');
        expect(code).toContain('@R.t');
        expect(code).toContain(`${p.count}x1`);
        expect(code).toContain(mix.stones[0]);
      }
    }
  });

  it('gives each layer its own seed and is deterministic', () => {
    const [a, b] = plan(800, 500, false);
    expect(chipCode(MIXES[0]!, a!, 1, 800, 500)).toBe(chipCode(MIXES[0]!, a!, 1, 800, 500));
    expect(chipCode(MIXES[0]!, a!, 1, 800, 500)).not.toBe(chipCode(MIXES[0]!, a!, 2, 800, 500));
    expect(chipCode(MIXES[0]!, a!, 1, 800, 500)).not.toBe(chipCode(MIXES[0]!, b!, 1, 800, 500));
  });

  it('sets brass only into the brass mix', () => {
    expect(inlayCode(MIXES.find((m) => m.brass)!, 1, 800, 500)).toContain('radial-gradient');
    expect(inlayCode(MIXES[0]!, 1, 800, 500)).toContain('background: none');
    expect(strips(5, 800, 500)).toEqual(strips(5, 800, 500));
  });

  it('reads the pointer in the sheen', () => {
    expect(sheenCode()).toContain('@ux');
    expect(sheenCode()).toContain('@uy');
  });

  it('runs a pour: cover, hold, reveal, idle', () => {
    expect(pourState(0).phase).toBe('cover');
    expect(pourState(0).edge).toBe(0);
    expect(pourState(550).phase).toBe('hold');
    expect(pourState(800).phase).toBe('reveal');
    expect(pourState(POUR_TOTAL).phase).toBe('idle');
    let last = -1;
    for (let t = 0; t < 520; t += 40) {
      const e = pourState(t).edge;
      expect(e).toBeGreaterThanOrEqual(last);
      last = e;
    }
    expect(slurryClip(pourState(300))).toContain('polygon');
  });
});
