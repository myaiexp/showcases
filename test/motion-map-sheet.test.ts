// The map-sheet showcase's pure logic: detents, pan clamps, camera targets, zoom about a point, the town's data
import { describe, expect, it } from 'vitest';
import { seeded } from '../src/random.ts';
import { PARKS, PLACES, RIVER, WORLD } from '../packages/motion/examples/map-sheet/data.ts';
import { cameraTarget, clampPan, clampZoom, detentYs, distToPolyline, minZoom, nearestDetent, panBounds, projectDetent, rise, soften, zoomAbout } from '../packages/motion/examples/map-sheet/logic.ts';

const world = { w: WORLD.w, h: WORLD.h };
const view = { w: 390, h: 700 };
/** Screen position of a world point under camera offset t at zoom z (the layer scales about the world's centre). */
const screen = (p: { x: number; y: number }, z: number, t: { x: number; y: number }) => ({
  x: world.w / 2 + (p.x - world.w / 2) * z + t.x,
  y: world.h / 2 + (p.y - world.h / 2) * z + t.y,
});

describe('detents', () => {
  const ys = detentYs(700);
  it('orders full above half above peek, with a sliver of sheet at peek', () => {
    expect(ys.full).toBeLessThan(ys.half);
    expect(ys.half).toBeLessThan(ys.peek);
    expect(700 - ys.peek).toBeGreaterThan(90);
    const card = detentYs(320);
    expect(card.full).toBeLessThan(card.half);
    expect(card.half).toBeLessThan(card.peek);
  });
  it('snaps to the nearest detent at rest', () => {
    expect(nearestDetent(ys.half + 10, ys)).toBe('half');
    expect(nearestDetent(ys.peek + 80, ys)).toBe('peek');
    expect(nearestDetent(0, ys)).toBe('full');
  });
  it('lets a flick carry past the nearest detent', () => {
    const y = ys.half + 20;
    expect(projectDetent(y, 0, ys)).toBe('half');
    expect(projectDetent(y, -2400, ys)).toBe('full');
    expect(projectDetent(y, 2400, ys)).toBe('peek');
    expect(projectDetent(ys.peek, -200, ys)).toBe('peek');
  });
  it('rises from 0 at peek to 1 at full and stays inside', () => {
    expect(rise(ys.peek, ys)).toBe(0);
    expect(rise(ys.full, ys)).toBe(1);
    expect(rise(ys.full - 90, ys)).toBe(1);
    expect(rise((ys.peek + ys.full) / 2, ys)).toBeCloseTo(0.5, 5);
  });
  it('gives only a fraction of the overshoot', () => {
    expect(soften(5, 0, 10)).toBe(5);
    expect(soften(-10, 0, 10, 0.3)).toBeCloseTo(-3);
    expect(soften(110, 0, 100, 0.5)).toBe(105);
  });
});

describe('zoom and pan', () => {
  it('never zooms out past the map or in past the maximum', () => {
    expect(minZoom(view, world)).toBeCloseTo(700 / 900, 5);
    expect(clampZoom(0.1, view, world)).toBeCloseTo(700 / 900, 5);
    expect(clampZoom(9, view, world)).toBe(3);
    expect(clampZoom(1.5, view, world)).toBe(1.5);
  });
  it('keeps the map over the view', () => {
    for (const z of [0.78, 1, 2.2, 3]) {
      const t = clampPan({ x: 9999, y: -9999 }, z, view, world);
      const topLeft = screen({ x: 0, y: 0 }, z, t);
      const bottomRight = screen({ x: world.w, y: world.h }, z, t);
      expect(topLeft.x).toBeLessThanOrEqual(1e-9);
      expect(bottomRight.y).toBeGreaterThanOrEqual(view.h - 1e-9);
      expect(panBounds(z, view, world).x[0]).toBeLessThanOrEqual(panBounds(z, view, world).x[1]);
    }
  });
  it('centres a map smaller than the view', () => {
    const t = clampPan({ x: 0, y: 0 }, 0.2, { w: 1200, h: 900 }, world);
    const c = screen({ x: 600, y: 450 }, 0.2, t);
    expect(c.x).toBeCloseTo(600);
    expect(c.y).toBeCloseTo(450);
  });
  it('puts a place in the middle of what the sheet leaves free', () => {
    const p = { x: 600, y: 450 };
    const t = cameraTarget(p, 2, view, world, { left: 0, bottom: 120 });
    const s = screen(p, 2, t);
    expect(s.x).toBeCloseTo(195);
    expect(s.y).toBeCloseTo(290);
    const side = cameraTarget(p, 2, { w: 1200, h: 720 }, world, { left: 384, bottom: 0 });
    expect(screen(p, 2, side).x).toBeCloseTo(792);
  });
  it('clamps a target near the edge instead of showing beyond the map', () => {
    const t = cameraTarget({ x: 5, y: 5 }, 2, view, world);
    expect(screen({ x: 0, y: 0 }, 2, t).x).toBeLessThanOrEqual(1e-9);
  });
  it('holds the focus point still while zooming', () => {
    const focus = { x: 120, y: 340 };
    const t0 = { x: -300, y: -200 };
    const under = (z: number, t: { x: number; y: number }) => ({ x: world.w / 2 + (focus.x - world.w / 2 - t.x) / z, y: world.h / 2 + (focus.y - world.h / 2 - t.y) / z });
    const t1 = zoomAbout(t0, 1.2, 2.4, focus, world);
    expect(under(2.4, t1).x).toBeCloseTo(under(1.2, t0).x);
    expect(under(2.4, t1).y).toBeCloseTo(under(1.2, t0).y);
  });
});

describe('the town', () => {
  it('measures distance to a polyline', () => {
    expect(distToPolyline(5, 3, [[0, 0], [10, 0]])).toBe(3);
    expect(distToPolyline(-4, 3, [[0, 0], [10, 0]])).toBe(5);
  });
  it('keeps every place on land, inside the map and off the water (the river is 48 wide)', () => {
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const p of PLACES) {
      expect(p.x).toBeGreaterThan(40);
      expect(p.x).toBeLessThan(WORLD.w - 40);
      expect(p.y).toBeGreaterThan(40);
      expect(p.y).toBeLessThan(WORLD.h - 40);
      expect(distToPolyline(p.x, p.y, RIVER), p.name).toBeGreaterThan(30);
    }
  });
  it('puts parks inside the map and the park places in a park', () => {
    for (const k of PARKS) expect(k.x + k.w).toBeLessThan(WORLD.w);
    for (const p of PLACES.filter((q) => q.cat === 'parks')) {
      expect(PARKS.some((k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h), p.name).toBe(true);
    }
  });
  it('draws the same town every time', () => {
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
