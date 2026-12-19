// Storm Jar logic: weather mappings, strike distance, the lightning generator
import { describe, expect, it } from 'vitest';
import { flicker, makeBolt } from '../packages/tone-js/examples/storm-jar/bolt.ts';
import { layout } from '../packages/tone-js/examples/storm-jar/jar.ts';
import {
  CARD_SECONDS,
  CARD_STRIKES,
  cardIntensity,
  closeness,
  dropProbability,
  rainCutoff,
  rainDb,
  thunderCutoff,
  thunderDelay,
  thunderProbability,
  thunderVelocity,
  windDb,
  windDepth,
} from '../packages/tone-js/examples/storm-jar/weather.ts';

const steps = Array.from({ length: 21 }, (_, k) => k / 20);
const rises = (f: (v: number) => number): void => {
  for (let k = 1; k < steps.length; k++) expect(f(steps[k]!)).toBeGreaterThan(f(steps[k - 1]!));
};

describe('storm-jar weather', () => {
  it('raises rain, droplets and wind with intensity', () => {
    for (const f of [rainDb, rainCutoff, dropProbability, windDb, windDepth]) rises(f);
    expect(dropProbability(1)).toBeLessThanOrEqual(1);
    expect(rainCutoff(1)).toBeLessThan(7000);
  });

  it('has no automatic thunder at 0.6 or below, then more of it', () => {
    for (const i of [0, 0.3, 0.6]) expect(thunderProbability(i)).toBe(0);
    expect(thunderProbability(0.61)).toBeGreaterThan(0);
    expect(thunderProbability(1)).toBeCloseTo(0.6);
    rises((v) => thunderProbability(0.6 + v * 0.4));
  });

  it('delays and darkens thunder with distance', () => {
    const near = closeness(0.7);
    const far = closeness(0.1);
    expect(near).toBeGreaterThan(far);
    expect(thunderDelay(far)).toBeGreaterThan(thunderDelay(near));
    expect(thunderCutoff(far)).toBeLessThan(thunderCutoff(near));
    expect(thunderVelocity(far)).toBeLessThan(thunderVelocity(near));
    expect(closeness(-1)).toBe(0);
    expect(closeness(9)).toBe(1);
  });

  it('scripts the card: intensity rises, two strikes with thunder inside the render', () => {
    rises((v) => cardIntensity(v * 9));
    expect(CARD_STRIKES).toHaveLength(2);
    for (const s of CARD_STRIKES) expect(s.t + thunderDelay(closeness(s.y))).toBeLessThan(CARD_SECONDS);
  });
});

describe('storm-jar lightning and jar', () => {
  it('draws a bolt from its start to its target, deterministically', () => {
    const a = makeBolt({ x: 0.3, y: 0.1 }, { x: 0.6, y: 0.9 }, 2, 5);
    const b = makeBolt({ x: 0.3, y: 0.1 }, { x: 0.6, y: 0.9 }, 2, 5);
    expect(a).toEqual(b);
    expect(a.trunk[0]).toEqual({ x: 0.3, y: 0.1 });
    expect(a.trunk.at(-1)).toEqual({ x: 0.6, y: 0.9 });
    expect(a.branches).toHaveLength(2);
  });

  it('flickers: dark before and long after, bright just after the strike', () => {
    expect(flicker(-0.1)).toBe(0);
    expect(flicker(1)).toBe(0);
    expect(flicker(0.04)).toBeGreaterThan(0.8);
  });

  it('keeps the jar fully inside any stage, at one aspect', () => {
    for (const [w, h] of [[340, 320], [560, 320], [1200, 720], [360, 800]] as const) {
      const L = layout(w, h);
      expect(L.x).toBeGreaterThanOrEqual(0);
      expect(L.x + L.w).toBeLessThanOrEqual(w);
      expect(L.y).toBeGreaterThanOrEqual(0);
      expect(L.y + L.h).toBeLessThanOrEqual(h);
      expect(L.w / L.h).toBeCloseTo(0.86);
    }
  });
});
