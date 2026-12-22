// The tile showroom's pure logic: code from state, tile counts, the floor plane and the glaze draw
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import {
  GLAZES,
  LAYOUTS,
  buildCode,
  floorSize,
  horizonY,
  reglaze,
  tileCount,
  type ShowroomState,
} from '../packages/css-doodle/examples/tile-showroom/glaze.ts';

const floor = floorSize(1200, 720);

describe('tile showroom code', () => {
  it('builds balanced code for every layout and glaze', () => {
    for (const layout of LAYOUTS) {
      for (const glaze of GLAZES) {
        const state: ShowroomState = { layout: layout.id, glaze: glaze.id, grout: 0.06, seed: 1 };
        const code = buildCode(state, floor, 1200, 300);
        expect(code).toContain('@use: spring;');
        expect(code).toContain('@tile.');
        expect(code).toContain(glaze.grout);
        expect([...code].filter((c) => c === '(').length).toBe([...code].filter((c) => c === ')').length);
      }
    }
  });

  it('keeps the tile count inside its bounds on any stage', () => {
    for (const [w, h] of [[340, 320], [390, 640], [1200, 720]] as const) {
      for (const layout of LAYOUTS) {
        const n = tileCount(layout, floorSize(w, h), w, 300);
        expect(n).toBeGreaterThanOrEqual(12);
        expect(n).toBeLessThanOrEqual(300);
      }
    }
  });

  it('widens the grout gap with the slider', () => {
    const at = (grout: number): number => {
      const code = buildCode({ layout: 'hex', glaze: 'delft', grout, seed: 1 }, floor, 1200, 300);
      return Number(/gap: ([\d.]+)/.exec(code)![1]);
    };
    expect(at(0)).toBe(0);
    expect(at(0.2)).toBeGreaterThan(at(0.1));
  });
});

describe('tile showroom floor', () => {
  it('puts the far edge of the plane above the frame on every stage size', () => {
    for (const [w, h] of [[340, 320], [390, 640], [560, 320], [1200, 720]] as const) {
      const f = floorSize(w, h);
      expect(f.width).toBeGreaterThanOrEqual(w * 2.4);
      expect(horizonY(w, h, f, h * 0.98)).toBeLessThanOrEqual(h * 0.2);
    }
  });
});

describe('tile showroom glazes', () => {
  it('draws a wobbled colour from the collection, the same each run of a seed', () => {
    const glaze = GLAZES[0]!;
    const a = Array.from({ length: 6 }, ((r) => () => reglaze(glaze, r))(seeded(5)));
    const b = Array.from({ length: 6 }, ((r) => () => reglaze(glaze, r))(seeded(5)));
    expect(a).toEqual(b);
    for (const css of a) expect(css).toMatch(/^oklch\(from #[0-9a-f]{6} calc\(l \+ -?[\d.]+\) c h\)$/);
  });
});
