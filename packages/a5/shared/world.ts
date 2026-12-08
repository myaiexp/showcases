// Natural Earth land and countries from world-atlas, plus city coordinates
import type { Feature, FeatureCollection, MultiLineString, MultiPolygon, Polygon } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import landTopo from 'world-atlas/land-110m.json';
import countriesTopo from 'world-atlas/countries-110m.json';
import type { cellToLonLat } from 'a5-js';

/**
 * `[longitude, latitude]` in degrees, the order A5 and GeoJSON use. a5-js brands its LonLat
 * type and does not export it, so this is that brand: make one with `ll()` or `lls()`.
 */
export type LonLat = ReturnType<typeof cellToLonLat>;

/** A coordinate A5 functions accept, from plain numbers. */
export const ll = (lon: number, lat: number): LonLat => [lon, lat] as LonLat;

/** A list of A5 coordinates (a ring, a route) from plain `[lon, lat]` pairs. */
export const lls = (points: readonly (readonly [number, number])[]): LonLat[] => points.map(([lon, lat]) => ll(lon, lat));

type Land = Topology<{ land: GeometryCollection }>;
type Countries = Topology<{ countries: GeometryCollection<{ name: string }> }>;

let landCache: FeatureCollection | null = null;
let bordersCache: MultiLineString | null = null;
let countriesCache: Feature<Polygon | MultiPolygon, { name: string }>[] | null = null;

/** The world's land (Natural Earth 1:110m), for the map background. */
export function land(): FeatureCollection {
  const topo = landTopo as unknown as Land;
  landCache ??= feature(topo, topo.objects.land) as FeatureCollection;
  return landCache;
}

/** Country borders between neighbours, for the map background. */
export function borders(): MultiLineString {
  const topo = countriesTopo as unknown as Countries;
  bordersCache ??= mesh(topo, topo.objects.countries, (a, b) => a !== b);
  return bordersCache;
}

function countries(): Feature<Polygon | MultiPolygon, { name: string }>[] {
  const topo = countriesTopo as unknown as Countries;
  countriesCache ??= (feature(topo, topo.objects.countries) as FeatureCollection<Polygon | MultiPolygon, { name: string }>)
    .features;
  return countriesCache;
}

/** Every country name in the dataset, sorted. */
export function countryNames(): string[] {
  return countries()
    .map((f) => f.properties.name)
    .sort();
}

/**
 * A country's polygons, each as GeoJSON-style rings `[outer, ...holes]` of `[lon, lat]`:
 * the shape `polygonToCells` takes, one polygon per call. Largest polygon first.
 */
export function countryPolygons(name: string): LonLat[][][] {
  const f = countries().find((c) => c.properties.name === name);
  if (!f) throw new Error(`No country named ${name}`);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = polys.map((p) => p.map((ring) => ring.map(([lon, lat]) => ll(lon!, lat!))));
  const size = (p: LonLat[][]): number => ringArea(p[0]!);
  return rings.sort((a, b) => size(b) - size(a));
}

/** A country's outline as one GeoJSON geometry, for drawing it under its cells. */
export function countryShape(name: string): Polygon | MultiPolygon {
  const f = countries().find((c) => c.properties.name === name);
  if (!f) throw new Error(`No country named ${name}`);
  return f.geometry;
}

/** Planar area of a ring in square degrees: only for ranking a country's polygons by size. */
function ringArea(ring: LonLat[]): number {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += (ring[j]![0] + ring[i]![0]) * (ring[j]![1] - ring[i]![1]);
  }
  return Math.abs(a / 2);
}

/** City centres, `[lon, lat]`. */
export const CITIES = {
  Paris: [2.3522, 48.8566],
  London: [-0.1276, 51.5074],
  Lyon: [4.8357, 45.764],
  Nice: [7.262, 43.7102],
  Berlin: [13.405, 52.52],
  Madrid: [-3.7038, 40.4168],
  Rome: [12.4964, 41.9028],
  Helsinki: [24.9384, 60.1699],
  Reykjavik: [-21.9426, 64.1466],
  'New York': [-74.006, 40.7128],
  'San Francisco': [-122.4194, 37.7749],
  'Mexico City': [-99.1332, 19.4326],
  'Buenos Aires': [-58.3816, -34.6037],
  'Rio de Janeiro': [-43.1729, -22.9068],
  Lima: [-77.0428, -12.0464],
  Cairo: [31.2357, 30.0444],
  Lagos: [3.3792, 6.5244],
  Nairobi: [36.8219, -1.2921],
  'Cape Town': [18.4241, -33.9249],
  Moscow: [37.6173, 55.7558],
  Istanbul: [28.9784, 41.0082],
  Dubai: [55.2708, 25.2048],
  Mumbai: [72.8777, 19.076],
  Delhi: [77.209, 28.6139],
  Singapore: [103.8198, 1.3521],
  Beijing: [116.4074, 39.9042],
  Tokyo: [139.6917, 35.6895],
  Sydney: [151.2093, -33.8688],
  Honolulu: [-157.8583, 21.3069],
  Anchorage: [-149.9003, 61.2181],
} as const satisfies Record<string, readonly [number, number]>;

export type City = keyof typeof CITIES;

/** A city's coordinate as a fresh mutable `[lon, lat]`. */
export const city = (name: City): LonLat => ll(CITIES[name][0], CITIES[name][1]);
