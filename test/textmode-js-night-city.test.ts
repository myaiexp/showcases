// Night city model: lots never overlap and stay in the block, heights stay in range, seeds repeat
import { describe, expect, it } from 'vitest';
import {
  BLOCK_HALF,
  LOT,
  LOTS,
  MAX_HEIGHT,
  MIN_HEIGHT,
  carPosition,
  generateCity,
  rooftopTower,
} from '../packages/textmode-js/examples/night-city/city.ts';

const seeds = Array.from({ length: 30 }, (_, i) => i * 37 + 1);

describe('night city layout', () => {
  it.each(seeds)('seed %i: footprints stay in their lot and inside the block', (seed) => {
    const { towers } = generateCity(seed);
    expect(towers.length).toBeGreaterThan(LOTS * LOTS - 4);
    for (const tw of towers) {
      const lx = (tw.i - (LOTS - 1) / 2) * (LOT + 4);
      const lz = (tw.j - (LOTS - 1) / 2) * (LOT + 4);
      expect(tw.cx - tw.w / 2).toBeGreaterThanOrEqual(lx - LOT / 2 - 1e-9);
      expect(tw.cx + tw.w / 2).toBeLessThanOrEqual(lx + LOT / 2 + 1e-9);
      expect(tw.cz - tw.d / 2).toBeGreaterThanOrEqual(lz - LOT / 2 - 1e-9);
      expect(tw.cz + tw.d / 2).toBeLessThanOrEqual(lz + LOT / 2 + 1e-9);
      expect(Math.abs(tw.cx) + tw.w / 2).toBeLessThan(BLOCK_HALF);
      expect(Math.abs(tw.cz) + tw.d / 2).toBeLessThan(BLOCK_HALF);
    }
  });

  it.each(seeds)('seed %i: no two towers overlap, and tiers sit on their body', (seed) => {
    const { towers } = generateCity(seed);
    for (let a = 0; a < towers.length; a++) {
      for (let b = a + 1; b < towers.length; b++) {
        const p = towers[a]!;
        const q = towers[b]!;
        const apartX = Math.abs(p.cx - q.cx) >= (p.w + q.w) / 2;
        const apartZ = Math.abs(p.cz - q.cz) >= (p.d + q.d) / 2;
        expect(apartX || apartZ).toBe(true);
      }
    }
    for (const tw of towers) {
      if (!tw.tier) continue;
      expect(Math.abs(tw.tier.cx - tw.cx) + tw.tier.w / 2).toBeLessThanOrEqual(tw.w / 2);
      expect(Math.abs(tw.tier.cz - tw.cz) + tw.tier.d / 2).toBeLessThanOrEqual(tw.d / 2);
      expect(tw.bodyH).toBeLessThan(tw.h);
    }
  });

  it.each(seeds)('seed %i: heights stay within range and vary', (seed) => {
    const { towers } = generateCity(seed);
    for (const tw of towers) {
      expect(tw.h).toBeGreaterThanOrEqual(MIN_HEIGHT);
      expect(tw.h).toBeLessThanOrEqual(MAX_HEIGHT);
    }
    expect(new Set(towers.map((tw) => tw.h)).size).toBeGreaterThan(5);
  });

  it('the same seed gives the same city, another seed a different one', () => {
    expect(generateCity(42)).toEqual(generateCity(42));
    expect(generateCity(42)).not.toEqual(generateCity(43));
  });

  it('uses the noise function it is given for the skyline', () => {
    const flat = generateCity(5, 0, () => 0);
    const high = generateCity(5, 0, () => 1);
    const mean = (hs: number[]): number => hs.reduce((s, h) => s + h, 0) / hs.length;
    expect(mean(high.towers.map((tw) => tw.h))).toBeGreaterThan(mean(flat.towers.map((tw) => tw.h)) + 5);
  });

  it('cars stay inside the block at any time and the rooftop tower exists', () => {
    const city = generateCity(9, 20);
    for (const secs of [0, 3.7, 90, 12345.6, -50]) {
      for (const car of city.cars) {
        const { x, z } = carPosition(car, secs);
        expect(Math.abs(x)).toBeLessThanOrEqual(BLOCK_HALF);
        expect(Math.abs(z)).toBeLessThanOrEqual(BLOCK_HALF);
      }
    }
    expect(city.towers).toContain(rooftopTower(city));
  });
});
