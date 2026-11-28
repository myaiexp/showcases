// Datasets for the D3 examples: the docs' data files, world-atlas, seeded samples
import * as d3 from 'd3';
import type { Feature, FeatureCollection, Geometry, MultiLineString } from 'geojson';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

/**
 * The docs ship two data files in `docs/public/data/`: the RIAA's US music revenue by format
 * (the stacked-area examples) and the Maunga Whau volcano heights (the contour examples).
 * Both are bundled as lazy text chunks, so loading one is a module import, never a fetch.
 * The world maps come from the world-atlas package the docs' geo pages draw with.
 */

const files = import.meta.glob<string>('../docs/repo/docs/public/data/*', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<unknown>>();

function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  let hit = cache.get(key) as Promise<T> | undefined;
  if (!hit) {
    hit = make();
    cache.set(key, hit);
  }
  return hit;
}

/** The raw text of a docs data file: "riaa-us-revenue.csv" or "volcano.json". */
export function text(file: string): Promise<string> {
  const load = files[`../docs/repo/docs/public/data/${file}`];
  if (!load) return Promise.reject(new Error(`no vendored data file ${file}`));
  return load();
}

export interface RiaaRow {
  format: string;
  group: string;
  year: Date;
  /** Millions of US dollars, inflation-adjusted. */
  revenue: number;
}

/** US recorded-music revenue by format and year, 1973–2018 (1,081 rows). Each call gets a copy. */
export async function riaa(): Promise<RiaaRow[]> {
  const rows = await once('riaa', async () => d3.csvParse(await text('riaa-us-revenue.csv'), d3.autoType) as unknown as RiaaRow[]);
  return rows.map((d) => ({ ...d, year: new Date(d.year) }));
}

export interface Volcano {
  width: number;
  height: number;
  /** Row-major heights in metres, width × height. */
  values: number[];
}

/** Maunga Whau (Mt Eden), 87 × 61 grid of heights. */
export async function volcano(): Promise<Volcano> {
  const v = await once('volcano', async () => JSON.parse(await text('volcano.json')) as Volcano);
  return { ...v, values: [...v.values] };
}

type CountryProps = { name: string };
export interface World {
  /** Every country, with `properties.name`. */
  countries: FeatureCollection<Geometry, CountryProps>;
  /** All land as one feature. */
  land: Feature<Geometry>;
  /** Borders between countries only (no coastlines). */
  borders: MultiLineString;
}

/** world-atlas at 1:110m, converted to GeoJSON with topojson-client. */
export function world(): Promise<World> {
  return once('world', async () => {
    const topo = (await import('world-atlas/countries-110m.json')).default as unknown as Topology<{
      countries: GeometryCollection<CountryProps>;
      land: GeometryCollection;
    }>;
    return {
      countries: feature(topo, topo.objects.countries),
      land: feature(topo, topo.objects.land).features[0] as Feature<Geometry>,
      borders: mesh(topo, topo.objects.countries, (a, b) => a !== b),
    };
  });
}

export interface WalkPoint {
  date: Date;
  value: number;
}

/**
 * A seeded random walk, one point a day from 2024-01-01: a price-like series for line, area
 * and axis examples. Same series on every visit for the same seed.
 */
export function walk(n = 365, seed = 0.42, start = 100): WalkPoint[] {
  const step = d3.randomNormal.source(d3.randomLcg(seed))(0, 1.4);
  const t0 = new Date(Date.UTC(2024, 0, 1));
  let v = start;
  return d3.range(n).map((i) => {
    v = Math.max(5, v + step());
    return { date: d3.utcDay.offset(t0, i), value: v };
  });
}
