// Crater Trail: bilinear heights, the sampled Catmull-Rom route, climb stats, Naismith, presets, layout
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PRESETS, describe as describeRoute } from '../packages/d3/examples/crater-trail/data.ts';
import { arrange } from '../packages/d3/examples/crater-trail/layout.ts';
import { contoursOf, INDEX, labelSpots, levels, MINOR } from '../packages/d3/examples/crater-trail/relief.ts';
import { createRoute, MAX_WAYPOINTS, STEP } from '../packages/d3/examples/crater-trail/route.ts';
import {
  formatHours,
  gradeAt,
  heightAt,
  naismith,
  profileAt,
  profileOf,
  routeStats,
  sampleRoute,
  type HeightGrid,
} from '../packages/d3/examples/crater-trail/terrain.ts';

const real = JSON.parse(readFileSync('packages/d3/docs/repo/docs/public/data/volcano.json', 'utf8')) as HeightGrid;
const flat: HeightGrid = { width: 20, height: 20, values: new Array<number>(400).fill(100) };
/** Rises 10 m per cell eastward: 100% grade along x with 10 m cells. */
const ramp: HeightGrid = { width: 20, height: 20, values: Array.from({ length: 400 }, (_, i) => (i % 20) * 10) };

describe('heightAt', () => {
  it('equals the value on every grid point of the real grid', () => {
    for (let j = 0; j < real.height; j += 3) {
      for (let i = 0; i < real.width; i += 2) expect(heightAt(real, i, j)).toBe(real.values[j * real.width + i]);
    }
  });

  it('is the mean of the four corners at a cell centre, and clamps outside the grid', () => {
    const corners = [0, 1, real.width, real.width + 1].map((k) => real.values[40 * real.width + 30 + k - 0] as number);
    expect(heightAt(real, 30.5, 40.5)).toBeCloseTo(corners.reduce((a, b) => a + b, 0) / 4, 9);
    expect(heightAt(real, -5, -5)).toBe(real.values[0]);
    expect(heightAt(real, 999, 999)).toBe(real.values[real.values.length - 1]);
  });
});

describe('sampleRoute', () => {
  const pts = [
    { x: 2, y: 3 },
    { x: 8, y: 12 },
    { x: 15, y: 6 },
    { x: 11, y: 1 },
  ];

  it('starts and ends on the waypoints and passes close to the middle ones', () => {
    const s = sampleRoute(pts, STEP);
    expect(s[0]).toEqual(pts[0]);
    expect(s[s.length - 1]?.x).toBeCloseTo(11, 9);
    for (const p of pts) expect(Math.min(...s.map((q) => Math.hypot(q.x - p.x, q.y - p.y)))).toBeLessThan(STEP);
  });

  it('spaces samples evenly along the curve', () => {
    const s = sampleRoute(pts, STEP);
    const gaps = s.slice(1).map((q, i) => Math.hypot(q.x - (s[i]?.x ?? 0), q.y - (s[i]?.y ?? 0)));
    expect(Math.max(...gaps)).toBeLessThanOrEqual(STEP + 1e-9);
    expect(Math.min(...gaps)).toBeGreaterThan(STEP * 0.8);
  });

  it('keeps two waypoints on their straight line and ignores a single one', () => {
    const s = sampleRoute([{ x: 1, y: 1 }, { x: 7, y: 9 }], 0.5);
    for (const p of s) expect(Math.abs((p.y - 1) * 6 - (p.x - 1) * 8)).toBeLessThan(1e-9);
    expect(sampleRoute([{ x: 4, y: 4 }], 0.5)).toHaveLength(1);
  });
});

describe('routeStats', () => {
  it('gives a flat route zero ascent, descent and grade', () => {
    const s = routeStats(sampleRoute([{ x: 2, y: 2 }, { x: 10, y: 5 }, { x: 16, y: 14 }], STEP), flat);
    expect(s.ascent).toBe(0);
    expect(s.descent).toBe(0);
    expect(s.maxGrade).toBe(0);
    expect(s.distance).toBeGreaterThan(150);
  });

  it('measures a 100% slope along the ramp and counts the climb out and the descent back', () => {
    const up = routeStats(sampleRoute([{ x: 2, y: 5 }, { x: 12, y: 5 }], STEP), ramp);
    expect(up.distance).toBeCloseTo(100, 6);
    expect(up.ascent).toBeCloseTo(100, 6);
    expect(up.maxGrade).toBeCloseTo(100, 4);
    const back = routeStats(sampleRoute([{ x: 12, y: 5 }, { x: 2, y: 5 }], STEP), ramp);
    expect(back.ascent).toBe(0);
    expect(back.descent).toBeCloseTo(100, 6);
  });

  it('reads distance in metres from cell size', () => {
    const s = routeStats(sampleRoute([{ x: 0, y: 0 }, { x: 3, y: 4 }], STEP), flat, 10);
    expect(s.distance).toBeCloseTo(50, 6);
  });
});

describe('naismith', () => {
  it('adds an hour per 600 m climbed and an hour per 5 km', () => {
    expect(naismith(5, 600)).toBe(2);
    expect(naismith(0, 600)).toBe(1);
    expect(naismith(10, 0)).toBe(2);
  });

  it('formats h:mm', () => {
    expect(formatHours(2)).toBe('2:00');
    expect(formatHours(0.5)).toBe('0:30');
    expect(formatHours(1 + 59.6 / 60)).toBe('2:00');
  });
});

describe('profileAt and gradeAt', () => {
  const profile = profileOf(sampleRoute([{ x: 2, y: 5 }, { x: 12, y: 5 }], STEP), ramp);

  it('interpolates between samples and clamps to the ends', () => {
    const mid = profileAt(profile, 50);
    expect(mid?.z).toBeCloseTo(70, 6);
    expect(mid?.x).toBeCloseTo(7, 6);
    expect(profileAt(profile, -10)?.d).toBe(0);
    expect(profileAt(profile, 1e9)?.d).toBeCloseTo(100, 6);
    expect(profileAt([], 5)).toBeNull();
  });

  it('reports the grade in percent', () => {
    expect(gradeAt(profile, 50)).toBeCloseTo(100, 4);
  });
});

describe('route model', () => {
  const p = (x: number, y: number) => ({ x, y });

  it('adds, moves, removes, undoes and clears waypoints', () => {
    const r = createRoute(real);
    expect(r.derived.stats).toBeNull();
    r.add(p(10, 10));
    expect(r.derived.stats).toBeNull();
    r.add(p(20, 20));
    expect(r.derived.stats?.distance).toBeGreaterThan(100);
    r.move(1, p(500, -4));
    expect(r.points[1]).toEqual(p(real.width - 1, 0));
    r.remove(0);
    expect(r.points).toHaveLength(1);
    r.add(p(3, 3));
    r.undo();
    expect(r.points).toHaveLength(1);
    r.clear();
    expect(r.points).toHaveLength(0);
    expect(r.derived.time).toBe('\u2013');
  });

  it('caps the waypoints and tags presets until the next edit', () => {
    const r = createRoute(real);
    for (let i = 0; i < MAX_WAYPOINTS + 5; i++) r.add(p(i, i));
    expect(r.points).toHaveLength(MAX_WAYPOINTS);
    r.set(PRESETS[0]?.points ?? [], 'rim');
    expect(r.tag).toBe('rim');
    r.move(0, p(30, 30));
    expect(r.tag).toBeNull();
  });

  it('clamps the cursor, clears the brush when the route changes, and notifies', () => {
    const r = createRoute(real);
    const seen: string[] = [];
    r.subscribe((c) => seen.push(c));
    r.set([p(10, 10), p(30, 20)]);
    const total = r.derived.stats?.distance ?? 0;
    r.setCursor(1e9);
    expect(r.cursor).toBeCloseTo(total, 9);
    r.setBrush([total * 0.2, total * 0.5]);
    expect(r.brush).not.toBeNull();
    r.move(1, p(31, 22));
    expect(r.brush).toBeNull();
    expect(seen).toEqual(['route', 'probe', 'probe', 'route']);
    r.clear();
    expect(r.cursor).toBeNull();
  });

  it('describes itself in words', () => {
    const r = createRoute(real);
    expect(describeRoute(r)).toMatch(/Tap the map/);
    r.set(PRESETS[0]?.points ?? [], 'rim');
    expect(describeRoute(r)).toMatch(/Naismith/);
  });
});

describe('presets on the real grid', () => {
  const run = (id: string) => {
    const r = createRoute(real);
    r.set(PRESETS.find((x) => x.id === id)?.points ?? [], id);
    return r;
  };

  it('keeps every waypoint on the grid', () => {
    for (const preset of PRESETS) {
      for (const q of preset.points) {
        expect(q.x).toBeGreaterThanOrEqual(0);
        expect(q.x).toBeLessThanOrEqual(real.width - 1);
        expect(q.y).toBeGreaterThanOrEqual(0);
        expect(q.y).toBeLessThanOrEqual(real.height - 1);
      }
    }
  });

  it('rim loops high, straight up is steeper than the spiral', () => {
    const rim = run('rim').derived.stats;
    const up = run('up').derived.stats;
    const spiral = run('spiral').derived.stats;
    expect(rim?.minZ).toBeGreaterThan(150);
    expect(up?.maxGrade).toBeGreaterThan(spiral?.maxGrade ?? Infinity);
    expect(spiral?.distance).toBeGreaterThan(up?.distance ?? Infinity);
    expect(spiral?.ascent).toBeGreaterThan(50);
  });
});

describe('relief', () => {
  const contours = contoursOf(real);

  it('has a level every MINOR metres inside the data range', () => {
    const ls = levels(real);
    expect(ls[0]).toBe(95);
    expect(ls.every((l) => l % MINOR === 0 && l > 94 && l < 195)).toBe(true);
    expect(contours.map((c) => c.value)).toEqual(ls);
  });

  it('puts each index label on its own contour', () => {
    const spots = labelSpots(contours, real.width, real.height);
    expect(spots.length).toBeGreaterThanOrEqual(4);
    for (const s of spots) {
      expect(s.level % INDEX).toBe(0);
      expect(Math.abs(heightAt(real, s.x - 0.5, s.y - 0.5) - s.level)).toBeLessThan(4);
    }
  });
});

describe('arrange', () => {
  const sizes: [number, number][] = [[340, 320], [390, 600], [560, 320], [900, 560], [1200, 720], [360, 420], [720, 420]];
  it.each(sizes)('fits %i x %i with no overlap', (w, h) => {
    for (const preview of [true, false]) {
      if (preview !== (h === 320)) continue;
      const a = arrange(w, h, preview);
      const rects = [a.map, a.stats, a.profile, ...(a.panel ? [a.panel] : [])];
      for (const r of rects) {
        expect(r.x).toBeGreaterThanOrEqual(0);
        expect(r.y).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w).toBeLessThanOrEqual(w);
        expect(r.y + r.h).toBeLessThanOrEqual(h);
        expect(r.w).toBeGreaterThan(0);
      }
      expect(a.map.h).toBeGreaterThanOrEqual(80);
      expect(a.profile.h).toBeGreaterThan(a.strip);
      rects.forEach((r, i) =>
        rects.slice(i + 1).forEach((o) => {
          const apart = r.x + r.w <= o.x || o.x + o.w <= r.x || r.y + r.h <= o.y || o.y + o.h <= r.y;
          expect(apart).toBe(true);
        }),
      );
    }
  });
});
