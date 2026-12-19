// Vowel Choir logic: formant interpolation, mouth shape and the Auto puck's path
import { describe, expect, it } from 'vitest';
import { LOOP_S, VOWELS } from '../packages/tone-js/examples/vowel-choir/data.ts';
import { autoPuck, formantsAt, mouthShape, nearestVowel } from '../packages/tone-js/examples/vowel-choir/formants.ts';

const lo = (k: 'f1' | 'f2' | 'f3'): number => Math.min(...VOWELS.map((v) => v[k]));
const hi = (k: 'f1' | 'f2' | 'f3'): number => Math.max(...VOWELS.map((v) => v[k]));

describe('vowel-choir formants', () => {
  it('returns a vowel\'s own formants with the puck exactly on it', () => {
    for (const v of VOWELS) expect(formantsAt(v.x, v.y)).toEqual({ f1: v.f1, f2: v.f2, f3: v.f3 });
  });

  it('stays between the table extremes everywhere on the chart, and outside it', () => {
    for (let i = -2; i <= 22; i++)
      for (let j = -2; j <= 22; j++) {
        const f = formantsAt(i / 20, j / 20);
        for (const k of ['f1', 'f2', 'f3'] as const) {
          expect(f[k]).toBeGreaterThanOrEqual(lo(k) - 1e-6);
          expect(f[k]).toBeLessThanOrEqual(hi(k) + 1e-6);
        }
      }
  });

  it('is close to a vowel next to it and moves smoothly', () => {
    const a = VOWELS.find((v) => v.letter === 'a')!;
    const near = formantsAt(a.x + 0.01, a.y);
    expect(Math.abs(near.f1 - a.f1)).toBeLessThan(15);
    const f = formantsAt(0.5, 0.3);
    const g = formantsAt(0.51, 0.3);
    expect(Math.abs(f.f2 - g.f2)).toBeLessThan(60);
  });

  it('finds the nearest vowel', () => {
    for (const v of VOWELS) expect(nearestVowel(v.x + 0.02, v.y - 0.02).letter).toBe(v.letter);
  });
});

describe('vowel-choir mouth', () => {
  const at = (l: string) => {
    const v = VOWELS.find((w) => w.letter === l)!;
    return mouthShape(formantsAt(v.x, v.y));
  };
  it('opens with F1: ah wider than ee', () => {
    expect(at('a').open).toBeGreaterThan(at('i').open + 0.6);
    for (const v of VOWELS) expect(at(v.letter).open).toBeGreaterThanOrEqual(0);
  });
  it('rounds with a low F2: oo and oh rounder than ee and eh', () => {
    expect(at('u').round).toBeGreaterThan(at('i').round + 0.5);
    expect(at('o').round).toBeGreaterThan(at('e').round + 0.3);
  });
  it('stays within 0..1', () => {
    for (let i = 0; i <= 20; i++)
      for (let j = 0; j <= 20; j++) {
        const m = mouthShape(formantsAt(i / 20, j / 20));
        for (const v of [m.open, m.round]) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
      }
  });
});

describe('vowel-choir auto puck', () => {
  it('stays on the chart', () => {
    for (let t = 0; t < LOOP_S * 2; t += 0.05) {
      const p = autoPuck(t);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
    }
  });
  it('loops without a jump', () => {
    const a = autoPuck(LOOP_S - 1e-3);
    const b = autoPuck(0);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.01);
  });
});
