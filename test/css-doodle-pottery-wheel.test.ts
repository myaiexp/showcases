// Pottery wheel: the profile geometry and the doodle code it feeds to @scene
import { describe, expect, it } from 'vitest';
import { GLAZES } from '../packages/css-doodle/examples/pottery-wheel/glazes.ts';
import {
  catmullRom,
  FLOOR,
  FOOT_Y,
  FORMS,
  LIP_Y,
  MAX_R,
  outline,
  pointsRow,
  resample,
} from '../packages/css-doodle/examples/pottery-wheel/profile.ts';
import { sceneCode } from '../packages/css-doodle/examples/pottery-wheel/scene.ts';

describe('profile', () => {
  it('passes through its handles', () => {
    const r = FORMS[1]!.radii;
    r.forEach((x, i) => expect(catmullRom(r, i)).toBeCloseTo(x, 6));
  });

  it('resamples the wall from foot to lip, never left of the axis', () => {
    for (const f of FORMS) {
      const pts = resample(f.radii, 24);
      expect(pts).toHaveLength(24);
      expect(pts[0]![1]).toBeCloseTo(FOOT_Y);
      expect(pts[23]![1]).toBeCloseTo(LIP_Y);
      for (const [x] of pts) expect(x).toBeGreaterThanOrEqual(0);
    }
    expect(Math.min(...resample([0.1, 0.1, 0.1, 0.1, 0.1, 0.1]).map(([x]) => x))).toBeGreaterThanOrEqual(0);
    expect(resample([0, 0.95, 0, 0.95, 0, 0.95], 60).every(([x]) => x >= 0)).toBe(true);
  });

  it('is hollow at the lip: the inner face sits inside the outer wall and the floor is closed', () => {
    for (const f of FORMS) {
      const o = outline(f.radii, 24);
      const lip = o.findIndex(([, y], i) => i > 0 && y === LIP_Y);
      const [outerX] = o[lip]!;
      const [innerX] = o[lip + 1]!;
      expect(innerX).toBeLessThan(outerX);
      expect(o.at(-1)).toEqual([0, FOOT_Y + FLOOR]);
      for (const [x] of o) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(MAX_R + 1e-9);
      }
    }
  });

  it('writes a points row of x y pairs', () => {
    const row = pointsRow(FORMS[0]!.radii);
    expect(row).not.toMatch(/NaN|undefined|(^|[ ,])-0(?![.\d])/);
    for (const pair of row.split(', ')) expect(pair.split(' ')).toHaveLength(2);
  });
});

describe('sceneCode', () => {
  const base = { radii: FORMS[2]!.radii, glaze: 'celadon', fired: false };
  it('is a pure function of its state', () => {
    expect(sceneCode(base)).toBe(sceneCode({ ...base }));
    expect(sceneCode({ ...base, radii: FORMS[1]!.radii })).not.toBe(sceneCode(base));
  });

  it('turns the thrown pot and holds the fired one still', () => {
    expect(sceneCode(base)).toContain('view: 40t 18');
    expect(sceneCode({ ...base, fired: true })).not.toMatch(/view: [^;]*t\b/);
  });

  it('has balanced parentheses and a lathe for every glaze', () => {
    for (const g of GLAZES) {
      for (const fired of [false, true]) {
        const code = sceneCode({ ...base, glaze: g.id, fired });
        expect(code.split('(').length).toBe(code.split(')').length);
        expect(code).toContain('lathe {');
        expect(code).toContain(g.rows.at(-1));
      }
    }
  });
});
