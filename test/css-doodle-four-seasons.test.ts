// Four seasons: palettes, code builders and tree fitting stay consistent
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EXTENT, PALETTE, SEASONS, depthFor, extentOf, groundCode, nextSeason, seasonOfMonth, treeBox, treeCode,
} from '../packages/css-doodle/examples/four-seasons/seasons.ts';

describe('palettes', () => {
  it('give every season the same variables', () => {
    const keys = Object.keys(PALETTE.spring).sort();
    for (const s of SEASONS) expect(Object.keys(PALETTE[s]).sort()).toEqual(keys);
  });
  it('turn spring, summer, autumn, winter and around', () => {
    expect(nextSeason('spring')).toBe('summer');
    expect(nextSeason('winter')).toBe('spring');
  });
  it('maps months to seasons', () => {
    expect([11, 0, 2, 5, 8].map(seasonOfMonth)).toEqual(['winter', 'winter', 'spring', 'summer', 'autumn']);
  });
  it('shrinks the leaves to nothing and caps the branches in winter only', () => {
    expect(PALETTE.winter['--ls']).toBe('0');
    expect(PALETTE.winter['--snow']).toBe('1');
    for (const s of ['spring', 'summer', 'autumn'] as const) expect(PALETTE[s]['--snow']).toBe('0');
  });
});

describe('treeCode', () => {
  it('builds a 1x2xD grid with the trunk at @z(1) and leaves at @z(D)', () => {
    const code = treeCode(depthFor(false));
    expect(code).toContain('@grid: 1x2x8 / 100%;');
    expect(code).toContain('@z(1) {');
    expect(code).toContain('@z(8) {');
    expect(treeCode(depthFor(true))).toContain('1x2x7');
  });
  it('clamps the depth so the cell count stays bounded', () => {
    expect(treeCode(40)).toContain('1x2x9');
    expect(treeCode(1)).toContain('1x2x3');
  });
  it('reads colours and eased durations from variables, never from literals', () => {
    expect(treeCode(8)).toContain('var(--t)');
    expect(groundCode(10)).toContain('10x1');
  });
});

describe('treeBox and extentOf', () => {
  it('measures the reach of branch rects inside the tree square', () => {
    const box = { left: 0, top: 0, right: 100, bottom: 100 };
    const e = extentOf([{ left: 10, right: 20, top: 30, bottom: 100 }, { left: 70, right: 90, top: 40, bottom: 80 }], box, 0);
    expect(e).toEqual({ x0: 0.1, x1: 0.9, top: 0.7 });
  });
  it('falls back to the default for nothing measurable', () => {
    expect(extentOf([], { left: 0, top: 0, right: 10, bottom: 10 })).toEqual(DEFAULT_EXTENT);
    expect(extentOf([{ left: 1, right: 1, top: 1, bottom: 1 }], { left: 0, top: 0, right: 10, bottom: 10 })).toEqual(DEFAULT_EXTENT);
  });
  it('fits the crown inside the stage at phone and desktop sizes', () => {
    const ext = { x0: -0.2, x1: 1.2, top: 1.1 };
    for (const [w, h, base] of [[390, 658, 150], [1166, 624, 70]] as const) {
      const b = treeBox(w, h, base, ext);
      expect(b.left + ext.x0 * b.size).toBeGreaterThanOrEqual(0);
      expect(b.left + ext.x1 * b.size).toBeLessThanOrEqual(w);
      expect(ext.top * b.size).toBeLessThanOrEqual(h - base);
    }
  });
});
