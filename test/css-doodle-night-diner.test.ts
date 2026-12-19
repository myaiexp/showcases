// Night diner: layout bounds, power logic, glyph placement and the generated sign code
import { describe, expect, it } from 'vitest';
import { GRPS, GROUP_DEFS, place } from '../packages/css-doodle/examples/night-diner/glyphs.ts';
import { allLit, anyLit, layoutFor, powerNext } from '../packages/css-doodle/examples/night-diner/layout.ts';
import { signCode } from '../packages/css-doodle/examples/night-diner/sign.ts';
import { wallCode, washCode } from '../packages/css-doodle/examples/night-diner/wall.ts';

const SIZES: [number, number, boolean][] = [
  [340, 320, true],
  [560, 320, true],
  [390, 640, false],
  [1280, 720, false],
  [1200, 420, false],
];

describe('layout', () => {
  it('keeps the brick grid small and the sign inside the wall at every size', () => {
    for (const [w, h, preview] of SIZES) {
      const l = layoutFor(w, h, preview);
      expect(l.cols).toBeLessThanOrEqual(64);
      expect(l.rows).toBeLessThanOrEqual(64);
      expect(l.cols * l.rows).toBeLessThan(700);
      expect(l.sy).toBeGreaterThanOrEqual(0);
      expect(l.sx).toBeGreaterThanOrEqual(0);
      expect(l.sy + 68 * l.k).toBeLessThanOrEqual(l.horizon);
      for (const g of GRPS) {
        expect(l.glow[g].x).toBeGreaterThan(0);
        expect(l.glow[g].x).toBeLessThan(w);
      }
    }
  });
});

describe('power', () => {
  it('switches off when anything is lit, and boots from dark', () => {
    const dim = allLit(false);
    expect(powerNext(allLit(true))).toEqual({ lit: dim, boot: false });
    expect(powerNext({ ...dim, cup: true })).toEqual({ lit: dim, boot: false });
    expect(powerNext(dim)).toEqual({ lit: allLit(true), boot: true });
    expect(anyLit(dim)).toBe(false);
  });
});

describe('glyphs', () => {
  it('moves absolute pairs and scales them', () => {
    expect(place('M 1 2 C 3 4, 5 6, 7 8', 10, 20, 2)).toBe('M 12 24 C 16 28, 20 32, 24 36');
  });
  it('keeps every tube drawing inside the board', () => {
    for (const g of GRPS) {
      for (const t of GROUP_DEFS[g].tubes) {
        if (t.d.startsWith('@')) continue;
        for (const [x, y] of [...t.d.matchAll(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g)].map((m) => [+m[1]!, +m[2]!])) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(110);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(68);
        }
      }
    }
  });
});

describe('code', () => {
  const lay = layoutFor(1200, 720, false);
  const balanced = (code: string): boolean => {
    let d = 0;
    for (const c of code) {
      if (c === '{' || c === '(') d++;
      if (c === '}' || c === ')') d--;
      if (d < 0) return false;
    }
    return d === 0;
  };
  it('writes balanced code for sign, reflection, wall and wash', () => {
    for (const reflect of [false, true]) {
      for (const boot of [false, true]) {
        expect(balanced(signCode(lay, allLit(true), { boot, reflect }))).toBe(true);
      }
    }
    expect(balanced(wallCode(lay))).toBe(true);
    expect(balanced(washCode(lay))).toBe(true);
  });
  it('marks switched-off groups, draws only on boot, and keeps blur and hit areas out of the reflection', () => {
    const lit = { ...allLit(true), cup: false };
    const plain = signCode(lay, lit, { boot: false, reflect: false });
    expect(plain).toContain('g.gp-cup.off');
    expect(plain).not.toContain('g.gp-script.off');
    expect(plain).not.toMatch(/draw: [\d.]+s [\d.]+s forwards/);
    expect(plain).toContain('@svg-filter');
    expect(plain).toContain('rect.hit.hit-arrow');
    const booted = signCode(lay, lit, { boot: true, reflect: true });
    expect(booted).toMatch(/draw: [\d.]+s [\d.]+s forwards/);
    expect(booted).not.toContain('@svg-filter');
    expect(booted).not.toContain('rect.hit');
  });
  it('gives the faulty tube the same flicker picks in the sign and its reflection', () => {
    const a = signCode(lay, allLit(true), { boot: false, reflect: false });
    const b = signCode(lay, allLit(true), { boot: false, reflect: true });
    const flk = (c: string): string => c.match(/g\.flk \{ animate opacity: [^/]+\/ [^;]+;/)![0];
    expect(flk(a)).toBe(flk(b));
    expect(flk(a)).toContain('@r(');
  });
});
