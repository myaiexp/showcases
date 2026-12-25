// Tests the shared seeded generators: pinned output, repeatability, and the seeds galleries pass
import { describe, expect, it } from 'vitest';
import { globSync, readFileSync } from 'node:fs';
import { seeded, seededLcg, seededMinstd, seededParkMiller, seededXorshift } from './random.ts';

const take = (next: () => number, n: number): number[] => Array.from({ length: n }, next);

/** mulberry32 as first published, with a signed state: what most galleries' sample data was drawn with. */
function published(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('seeded', () => {
  it('keeps its output: every gallery picture depends on it', () => {
    expect(take(seeded(7), 4).map((v) => v * 4294967296)).toEqual(take(published(7), 4).map((v) => v * 4294967296));
    expect(take(seeded(7), 3)).toMatchInlineSnapshot(`
      [
        0.011704753153026104,
        0.06195825757458806,
        0.97690763277933,
      ]
    `);
  });

  it('matches published mulberry32 for any integer seed, past 32 bits and below zero too', () => {
    const seeds = [0, 1, -1, -7919, 2 ** 31 - 1, 2 ** 31, 2 ** 32 - 1, 2 ** 32 + 5, 131 * 2654435761];
    for (let i = 0; i < 500; i++) seeds.push(i * 7919 + 13);
    for (const seed of seeds) expect(take(seeded(seed), 20), `seed ${seed}`).toEqual(take(published(seed), 20));
  });

  it('stays in [0, 1) and spreads over it', () => {
    const values = take(seeded(3), 10_000);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThan(1);
    expect(values.reduce((a, b) => a + b, 0) / values.length).toBeCloseTo(0.5, 1);
  });

  it('gives each call its own sequence, and uses seed 1 when none is given', () => {
    const a = seeded(5);
    a();
    expect(take(seeded(5), 3)).not.toEqual(take(a, 3));
    expect(take(seeded(), 3)).toEqual(take(seeded(1), 3));
  });
});

describe('seededLcg', () => {
  it('is the 1664525/1013904223 generator the galleries pasted, for every integer seed', () => {
    for (const seed of [0, 1, 3, 7, 99, 2024, 2 ** 31, 2 ** 32 - 1]) {
      let s = seed;
      const pasted = (): number => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
      expect(take(seededLcg(seed), 50), `seed ${seed}`).toEqual(take(pasted, 50));
    }
  });
});

describe('seededParkMiller', () => {
  it('is the 16807 generator the ECharts examples pasted', () => {
    for (const seed of [1, 5, 11, 99, 2147483646]) {
      let s = seed;
      const pasted = (): number => (s = (s * 16807) % 2147483647) / 2147483647;
      expect(take(seededParkMiller(seed), 50), `seed ${seed}`).toEqual(take(pasted, 50));
    }
  });
});

describe('seededXorshift', () => {
  it('is the 13/17/5 xorshift the A-Frame textures were painted with, seed 0 counting as 1', () => {
    for (const seed of [0, 1, 3, 7, 11, 2 ** 32 - 1]) {
      let s = seed || 1;
      const pasted = (): number => {
        s ^= s << 13;
        s ^= s >>> 17;
        s ^= s << 5;
        return (s >>> 0) / 4294967296;
      };
      expect(take(seededXorshift(seed), 50), `seed ${seed}`).toEqual(take(pasted, 50));
    }
  });
});

describe('seededMinstd', () => {
  it('is Park-Miller stretched to start at 0: (state - 1) / (2^31 - 2)', () => {
    let s = 7;
    const inline = (): number => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    expect(take(seededMinstd(7), 200)).toEqual(take(inline, 200));
    expect(seededMinstd(1407677000)()).toBe(0); // the seed whose next state is 1
  });
});

it('no example steps one of these generators itself to get a fraction', () => {
  // The density heatmap and Fair Isle take whole numbers from the state, which nothing here offers.
  const own = globSync('packages/*/{shared,examples}/**/*.ts').filter((file) => {
    const code = readFileSync(file, 'utf8');
    return /\* (16807|1664525)\b/.test(code) && /\/ (214748364[678]|4294967296|2 \*\* 32)\b/.test(code);
  });
  expect(own).toEqual([]);
});
