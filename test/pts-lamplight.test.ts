// Lamplight's geometry: visibility polygons, sightlines to artworks, and lit/shadow areas
import { Group, Polygon, Pt } from 'pts';
import { describe, expect, it } from 'vitest';
import { coverage, floorRings, litBy, ringsArea, sees, visibility } from '../packages/pts/examples/lamplight/light.ts';
import { buildScene, canStand, LAYOUTS, nearestStand, type Scene } from '../packages/pts/examples/lamplight/scene.ts';

const near = (a: number, b: number, tol: number): void => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

/** An empty square room with one artwork on the top wall and an optional wall across the middle. */
function square(withWall: boolean): Scene {
  const scene = buildScene(0, { x: 0, y: 0, w: 400, h: 400 });
  const obstacles = withWall ? [Group.fromArray([new Pt(150, 150), new Pt(250, 150), new Pt(250, 170), new Pt(150, 170)])] : [];
  const segments: Group[] = [];
  for (const poly of [scene.floor, ...obstacles]) for (let i = 0; i < poly.length; i++) segments.push(Group.fromArray([poly[i]!, poly[(i + 1) % poly.length]!]));
  const eye = new Pt(200, 5);
  return { ...scene, obstacles, segments, plinths: [], art: [{ a: new Pt(180, 0), b: new Pt(220, 0), eye, normal: new Pt(0, 1) }] };
}

describe('visibility polygon', () => {
  it('is the whole room for a lamp in an empty square room', () => {
    const scene = square(false);
    for (const lamp of [new Pt(200, 200), new Pt(40, 60), new Pt(370, 390)]) {
      const poly = visibility(lamp, scene.segments);
      near(Polygon.area(poly), 400 * 400, 400 * 400 * 0.002);
      for (const p of poly) expect(p.x >= -0.01 && p.x <= 400.01 && p.y >= -0.01 && p.y <= 400.01).toBe(true);
    }
  });

  it('never reaches behind a wall', () => {
    const scene = square(true);
    const poly = visibility(new Pt(200, 100), scene.segments);
    // The wall (y 150..170) shades the strip below it: no vertex lies straight behind its middle.
    expect(poly.some((p) => p.y > 171 && p.x > 190 && p.x < 210)).toBe(false);
    expect(Polygon.area(poly)).toBeLessThan(400 * 400 - 100 * 100);
  });
});

describe('artworks', () => {
  it('stay unlit when a wall lies between lamp and artwork', () => {
    expect(sees(new Pt(200, 100), square(true).art[0]!, square(true).segments)).toBe(true);
    const walled = square(true);
    walled.art[0]!.eye.to(200, 395);
    expect(sees(new Pt(200, 100), walled.art[0]!, walled.segments)).toBe(false);
    expect(litBy(walled, [new Pt(200, 100), new Pt(200, 300)])[0]).toEqual([1]);
  });
});

describe('coverage', () => {
  it('counts the room minus walls and plinths as the floor, and a lit floor as fully lit', () => {
    const scene = square(true);
    const floor = floorRings({ ...scene });
    near(ringsArea(floor), 400 * 400 - 100 * 20, 1);
    const all = coverage(floor, [Group.fromArray([new Pt(-5, -5), new Pt(405, -5), new Pt(405, 405), new Pt(-5, 405)])]);
    expect(all.lit).toBeGreaterThan(0.999);
  });

  it('reports the shadow behind a wall as the unlit share', () => {
    const scene = square(true);
    const lamp = new Pt(200, 100);
    const c = coverage(floorRings(scene), [visibility(lamp, scene.segments)]);
    // By hand: the shadow is a widening wedge below the wall, about 48% of the floor.
    near(c.lit, 0.52, 0.05);
    near(c.shadowArea + c.lit * c.floorArea, c.floorArea, 1);
  });
});

describe('layouts', () => {
  const shapes: [number, number][] = [[312, 270], [362, 532], [520, 300], [1170, 600]];
  it.each([...Array(LAYOUTS).keys()])('layout %i holds at every size, with six artworks and lamps that can stand', (i) => {
    for (const [w, h] of shapes) {
      const scene = buildScene(i, { x: 14, y: 40, w, h });
      expect(scene.art).toHaveLength(6);
      for (const [fx, fy] of scene.lampStarts) {
        const start = nearestStand(scene, [scene.rect.x + fx * w, scene.rect.y + fy * h]);
        expect(canStand(scene, start)).toBe(true);
      }
      for (const o of scene.obstacles) for (const p of o) expect(p.x > 14 - 30 && p.x < 14 + w + 30).toBe(true);
      expect(ringsArea(floorRings(scene))).toBeGreaterThan(w * h * 0.6);
    }
  });

  it('keeps every artwork on a wall, in front of a segment', () => {
    for (let i = 0; i < LAYOUTS; i++) {
      const scene = buildScene(i, { x: 0, y: 0, w: 600, h: 360 });
      for (const art of scene.art) expect(canStand(scene, art.eye, 0)).toBe(true);
    }
  });
});
