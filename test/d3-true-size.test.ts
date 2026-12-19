// The True Size: moving a country is a pure rotation (area, centroid, winding) and Mercator's inflation
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { describe, expect, it } from 'vitest';
import topo from 'world-atlas/countries-110m.json';
import { apparentScale, centroidOf, moveTo, orthographicScale, type Land, type LonLat } from '../packages/d3/examples/true-size/move.ts';
import { createModel } from '../packages/d3/examples/true-size/model.ts';
import { createProjector } from '../packages/d3/examples/true-size/projections.ts';

const t = topo as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const lands = feature(t, t.objects.countries).features as unknown as Land[];
const named = (name: string): Land => {
  const f = lands.find((l) => l.properties.name === name);
  if (!f) throw new Error(name);
  return f;
};
const NAMES = ['Greenland', 'Russia', 'Brazil', 'Australia', 'Finland'];
const TARGETS: LonLat[] = [[20, 2], [-60, -10], [10, 52], [179, -60], [0, 80], [-170, 30]];
const angle = (a: LonLat, b: LonLat): number => (d3.geoDistance(a, b) * 180) / Math.PI;

describe('moveTo', () => {
  it.each(NAMES)('%s keeps its area when moved (within 1e-9)', (name) => {
    const land = named(name);
    for (const to of TARGETS) expect(Math.abs(d3.geoArea(moveTo(land, to)) - d3.geoArea(land))).toBeLessThan(1e-9);
  });

  it.each(NAMES)('%s lands its centroid within 0.5 degrees of the target', (name) => {
    const land = named(name);
    for (const to of TARGETS) expect(angle(centroidOf(moveTo(land, to)), to)).toBeLessThan(0.5);
  });

  it.each(NAMES)('%s stays clockwise: its area stays under 2π, not "the rest of the sphere"', (name) => {
    const land = named(name);
    for (const to of TARGETS) expect(d3.geoArea(moveTo(land, to))).toBeLessThan(2 * Math.PI);
  });

  it('keeps north up: moving there and back gives the original shape', () => {
    const land = named('Brazil');
    const home = centroidOf(land);
    const back = moveTo(moveTo(land, [30, 60]), home);
    const [x, y] = d3.geoCentroid(back);
    expect(angle([x, y], home)).toBeLessThan(0.01);
    const a = land.geometry.type === 'MultiPolygon' ? land.geometry.coordinates[0]![0]![0]! : land.geometry.coordinates[0]![0]!;
    const b = back.geometry.type === 'MultiPolygon' ? back.geometry.coordinates[0]![0]![0]! : back.geometry.coordinates[0]![0]!;
    expect(angle([a[0]!, a[1]!], [b[0]!, b[1]!])).toBeLessThan(0.01);
  });
});

describe('apparent size', () => {
  it('is 1 on the equator and about 4 at 60 degrees', () => {
    expect(apparentScale(0)).toBe(1);
    expect(apparentScale(60)).toBeCloseTo(4, 6);
  });
  it('is 1 at the globe centre and 0 at its rim', () => {
    expect(orthographicScale([10, 20], [10, 20])).toBeCloseTo(1, 9);
    expect(orthographicScale([100, 20], [10, 20])).toBeLessThan(0.2);
  });
});

describe('model', () => {
  const model = createModel(lands);
  it('leaves Antarctica out and moves countries without touching their home', () => {
    expect(model.byId.has('Antarctica')).toBe(false);
    const g = model.byId.get('Greenland')!;
    model.setTarget('Greenland', [20, 2]);
    expect(model.isMoved('Greenland')).toBe(true);
    expect(angle(centroidOf(model.land('Greenland')), [20, 2])).toBeLessThan(0.5);
    expect(model.byId.get('Greenland')!.land).toBe(g.land);
    model.clear('Greenland');
    expect(model.land('Greenland')).toBe(g.land);
  });
});

describe('projector', () => {
  it('inverts the pixel under a point on each map at rest', () => {
    const p = createProjector();
    p.fit(800, 450);
    for (const kind of ['mercator', 'equalEarth', 'orthographic'] as const) {
      p.set(kind, kind, 0);
      const px = p.projection([24, 61]);
      expect(px).not.toBeNull();
      const back = p.invert(kind, px as [number, number]);
      expect(back && angle(back, [24, 61])).toBeLessThan(0.1);
    }
  });
  it('draws every map and the morph between them without NaN', () => {
    const p = createProjector();
    p.fit(640, 360);
    const path = d3.geoPath(p.projection);
    const g = named('Russia');
    for (const [a, b, k] of [['mercator', 'mercator', 0], ['mercator', 'equalEarth', 0.5], ['equalEarth', 'orthographic', 0.5], ['orthographic', 'orthographic', 0]] as const) {
      p.set(a, b, k);
      expect(String(path(g))).not.toMatch(/NaN/);
      expect(String(path({ type: 'Sphere' }))).not.toMatch(/NaN/);
    }
  });
});
