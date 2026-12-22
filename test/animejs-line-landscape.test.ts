// Line Landscape: seeded scenes repeat, stay on the sheet, and keep the point counts morphing needs
import { describe, expect, it } from 'vitest';
import { PALETTES, type Tod } from '../packages/animejs/examples/line-landscape/palette.ts';
import {
  BIRDS, CLOUDS, H, LAKE, PER_RANGE, RANGES, RIPPLES, W, generate,
} from '../packages/animejs/examples/line-landscape/terrain.ts';

const TODS = Object.keys(PALETTES) as Tod[];
const SEEDS = Array.from({ length: 60 }, (_, i) => i);
const TERRAIN = RANGES * PER_RANGE;

const points = (d: string): [number, number][] =>
  [...d.matchAll(/[ML](\S+) (\S+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

describe('generate', () => {
  it('returns the same landscape for the same seed and another for the next', () => {
    expect(generate(7, 'dusk')).toEqual(generate(7, 'dusk'));
    expect(generate(7, 'dusk').paths).not.toEqual(generate(8, 'dusk').paths);
  });

  it('gives every path the same number of points in every landscape', () => {
    const counts = generate(0, 'dawn').paths.map((d) => points(d).length);
    expect(counts).toHaveLength(TERRAIN + RIPPLES + CLOUDS + 1);
    for (const seed of SEEDS) {
      for (const tod of TODS) expect(generate(seed, tod).paths.map((d) => points(d).length)).toEqual(counts);
    }
  });

  it('changes only the light and its reflections with the time of day', () => {
    for (const seed of SEEDS) {
      const [first, ...rest] = TODS.map((tod) => generate(seed, tod));
      const land = (l: typeof first) => ({
        terrain: l!.paths.slice(0, TERRAIN),
        sky: l!.paths.slice(TERRAIN + RIPPLES),
        birds: l!.birds,
        sunX: l!.sun.x,
      });
      for (const l of rest) expect(land(l)).toEqual(land(first));
    }
  });

  it('draws nothing off the sheet: finite points, lake lines below the shore, sun and birds in the sky', () => {
    const faults: string[] = [];
    for (const seed of SEEDS) {
      for (const tod of TODS) {
        const l = generate(seed, tod);
        l.paths.forEach((d, k) => {
          const lake = k >= TERRAIN && k < TERRAIN + RIPPLES;
          for (const [x, y] of points(d)) {
            // Written so that NaN fails too. The ridges run 100 units past each side of the sheet.
            if (!(x >= -100 && x <= W + 100 && y >= (lake ? LAKE : 0) && y <= H)) faults.push(`${seed} ${tod} path ${k}: ${x},${y}`);
          }
        });
        const r = l.sun.scale * 70;
        if (!(l.sun.x - r > 0 && l.sun.x + r < W && l.sun.y - r > 0 && l.sun.y < LAKE)) faults.push(`${seed} ${tod} sun`);
        if (l.birds.length !== BIRDS) faults.push(`${seed} ${tod} bird count`);
        for (const b of l.birds) if (!(b.x > 0 && b.x < W && b.y > 0 && b.y < LAKE)) faults.push(`${seed} ${tod} bird`);
      }
    }
    expect(faults).toEqual([]);
  });
});
