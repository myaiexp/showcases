// Orrery: gear outlines stay between root and tip, orbits keep the sun at a focus, ticks point inward
import { describe, expect, it } from 'vitest';
import { PLANETS, REACH, TRAINS } from '../packages/animejs/examples/orrery/data.ts';
import { gearPath, orbitPath, tickRing } from '../packages/animejs/examples/orrery/geometry.ts';

type Pt = [number, number];
const ROUNDING = 0.011; // the paths carry two decimals
const radius = ([x, y]: Pt): number => Math.hypot(x, y);
/** Each subpath's M, L and arc end points. */
const subpaths = (d: string): Pt[][] =>
  d.split('M').slice(1).map((sub) =>
    sub.split(/[LA]/).map((seg): Pt => {
      const nums = seg.replace('Z', '').trim().split(/\s+/).map(Number);
      return [nums.at(-2)!, nums.at(-1)!];
    }));

describe('gearPath', () => {
  const teethCounts = [...new Set(TRAINS.flatMap((t) => t.gears.map((g) => g.teeth)))];

  it.each(teethCounts)('cuts %i teeth, each from the root circle out past the pitch circle', (teeth) => {
    const [outline] = subpaths(gearPath(teeth));
    const pitch = teeth / 2;
    const beyond = outline!.map((p) => radius(p) > pitch);
    expect(beyond.filter((out, i) => out && !beyond.at(i - 1))).toHaveLength(teeth);
    // Meshing gears sit a pitch radius each apart, so a tip must fit in the other gear's root gap
    const tip = Math.max(...outline!.map(radius)) - pitch;
    const gap = pitch - Math.min(...outline!.map(radius));
    expect(tip).toBeGreaterThan(0);
    expect(tip).toBeLessThan(gap);
  });

  it.each(teethCounts)('runs the %i-tooth outline once around without doubling back', (teeth) => {
    const [outline] = subpaths(gearPath(teeth));
    let total = 0;
    outline!.forEach((p, i) => {
      const q = outline![(i + 1) % outline!.length]!;
      const turn = Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]);
      expect(turn).toBeGreaterThan(-ROUNDING / 2);
      total += turn;
    });
    expect(total).toBeCloseTo(2 * Math.PI, 6);
  });

  it.each(teethCounts)('cuts five spoke windows inside the %i-tooth rim', (teeth) => {
    const [outline, ...windows] = subpaths(gearPath(teeth));
    const root = Math.min(...outline!.map(radius));
    expect(windows).toHaveLength(5);
    for (const p of windows.flat()) expect(radius(p)).toBeLessThan(root);
  });
});

describe('orbitPath', () => {
  /** Start x, far x and the radii of a path made of two half-ellipse arcs. */
  const parse = (d: string) => {
    const m = /^M(\S+) 0A(\S+) (\S+) 0 1 1 (\S+) 0A/.exec(d)!;
    return { start: Number(m[1]), rx: Number(m[2]), ry: Number(m[3]), far: Number(m[4]) };
  };

  it.each(PLANETS)('starts $name at perihelion, with the sun at a focus', ({ a, e }) => {
    const { start, far, rx, ry } = parse(orbitPath(a, e));
    expect(Math.abs(start - a * (1 - e))).toBeLessThan(ROUNDING);
    expect(Math.abs(far + a * (1 + e))).toBeLessThan(ROUNDING);
    const centre = (start + far) / 2;
    expect(centre + Math.sqrt(rx * rx - ry * ry)).toBeCloseTo(0, 0);
  });

  it('grows the fine outer line by the same amount at both ends', () => {
    const inner = parse(orbitPath(186, 0.07));
    const outer = parse(orbitPath(186, 0.07, 5));
    expect(outer.start - inner.start).toBeCloseTo(5, 1);
    expect(inner.far - outer.far).toBeCloseTo(5, 1);
  });

  it('keeps every orbit clear of the next and inside the engraved ring', () => {
    PLANETS.forEach((p, i) => {
      const next = PLANETS[i + 1];
      expect(p.a * (1 + p.e)).toBeLessThan(next ? next.a * (1 - next.e) : REACH);
    });
  });
});

describe('tickRing', () => {
  it('draws every tick inward from the ring, a long one every `every`', () => {
    const lengths = subpaths(tickRing(88, 60, 5, 10, 4)).map(([from, to]) => {
      expect(Math.abs(radius(from!) - 88)).toBeLessThan(ROUNDING);
      return Math.round(radius(from!) - radius(to!));
    });
    expect(lengths).toEqual(Array.from({ length: 60 }, (_, i) => (i % 5 === 0 ? 10 : 4)));
  });
});
