// Moves a country over the sphere by a pure rotation, so its true area and shape never change
import * as d3 from 'd3';
import type { Feature, MultiPolygon, Polygon, Position } from 'geojson';

export type LonLat = [number, number];
export type Land = Feature<Polygon | MultiPolygon, { name: string }>;

/** Mean Earth radius, for turning steradians into square kilometres. */
export const EARTH_KM = 6371;

/**
 * The rotation that takes `from` to `to` and keeps north up at both ends. First it turns the
 * globe so `from` sits at (0, 0) (a spin about the poles, then a tilt along the meridian), then it
 * undoes the same turn for `to`. Adding Δλ and Δφ to every vertex would be no rotation at all:
 * at high latitudes it shears the shape.
 */
export function rotationBetween(from: LonLat, to: LonLat): (point: LonLat) => LonLat {
  const toOrigin = d3.geoRotation([-from[0], -from[1]]);
  const fromOrigin = d3.geoRotation([-to[0], -to[1]]);
  return (point) => fromOrigin.invert(toOrigin(point));
}

/** The same land with every vertex passed through `fn`. */
export function mapLand(land: Land, fn: (p: LonLat) => LonLat): Land {
  const at = (p: Position): Position => fn([p[0] ?? 0, p[1] ?? 0]);
  const geometry: Polygon | MultiPolygon =
    land.geometry.type === 'Polygon'
      ? { type: 'Polygon', coordinates: land.geometry.coordinates.map((ring) => ring.map(at)) }
      : { type: 'MultiPolygon', coordinates: land.geometry.coordinates.map((poly) => poly.map((ring) => ring.map(at))) };
  return { ...land, geometry };
}

/** Where a country's centre of mass sits on the sphere. */
export function centroidOf(land: Land): LonLat {
  const [lon, lat] = d3.geoCentroid(land);
  return [lon, lat];
}

/** `land` turned on the sphere until its centroid is at `target`. */
export function moveTo(land: Land, target: LonLat, from: LonLat = centroidOf(land)): Land {
  return mapLand(land, rotationBetween(from, target));
}

/** True area in square kilometres. */
export function areaKm2(land: Land): number {
  return d3.geoArea(land) * EARTH_KM * EARTH_KM;
}

/** Mercator stretches lengths by 1/cos φ both ways, so areas by 1/cos² φ (1 on the equator). */
export function apparentScale(lat: number): number {
  const c = Math.cos((lat * Math.PI) / 180);
  return 1 / Math.max(c * c, 1e-6);
}

/** The orthographic globe squeezes land toward its rim: areas shrink by cos(distance from centre). */
export function orthographicScale(point: LonLat, centre: LonLat): number {
  return Math.max(0, Math.cos(d3.geoDistance(point, centre)));
}
