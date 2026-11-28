// Vector tile route: a made-up island and the countries, cut and encoded as MVT
import { GeoJSONVT, type GeoJSONVTTile } from '@maplibre/geojson-vt';
import { fromGeojsonVt } from '@maplibre/vt-pbf';
import type { Feature, FeatureCollection, Geometry, Position } from 'geojson';
import type { Reply } from './tile-server.ts';
import { seeded, type LngLat } from './data.ts';
import { countries } from './world.ts';

/**
 * The data behind https://tiles.example/vector/{z}/{x}/{y}.pbf. Nothing here is real: a made-up
 * island (Seed Island, in the mid-Atlantic, away from every country) with a town, villages,
 * roads, lakes and buildings, drawn from a seeded generator, plus the Natural Earth countries
 * for the world scale. geojson-vt cuts it into tiles; vt-pbf encodes each one as a Mapbox
 * Vector Tile. The layers are `land`, `landuse`, `water`, `roads`, `buildings` and `places`.
 */
export const ISLAND_CENTER: LngLat = [-30, 12];
export const ISLAND_RADIUS_KM = 14;

/** Highest zoom the server cuts; deeper tiles reuse the z14 data (overzoom is the layer's job). */
export const MVT_MAX_ZOOM = 14;

type Props = Record<string, string | number>;
type Feat = Feature<Geometry, Props>;

/** Kilometres east/north of the island centre to longitude/latitude. */
function km(x: number, y: number): LngLat {
  return [ISLAND_CENTER[0] + x * 0.00919, ISLAND_CENTER[1] + y * 0.00899];
}

function coastRadius(theta: number): number {
  return 14 + 3 * Math.sin(3 * theta + 1) + 2 * Math.sin(5 * theta + 2) + 1.2 * Math.sin(9 * theta + 0.5);
}

function blob(cx: number, cy: number, r: number, rand: () => number, points = 24): Position[] {
  const phase = rand() * 6;
  const ring: Position[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (1 + 0.22 * Math.sin(3 * a + phase) + 0.1 * Math.sin(5 * a + phase * 2));
    ring.push(km(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr));
  }
  ring.push(ring[0]!);
  return ring;
}

function poly(ring: Position[]): Geometry {
  return { type: 'Polygon', coordinates: [ring] };
}

function line(points: [number, number][]): Geometry {
  return { type: 'LineString', coordinates: points.map(([x, y]) => km(x, y)) };
}

interface Source {
  land: Feat[];
  landuse: Feat[];
  water: Feat[];
  roads: Feat[];
  buildings: Feat[];
  places: Feat[];
}

function generate(): Source {
  const rand = seeded(77);
  let id = 1;
  const f = (geometry: Geometry, properties: Props): Feat => ({ type: 'Feature', id: id++, properties, geometry });
  const out: Source = { land: [], landuse: [], water: [], roads: [], buildings: [], places: [] };

  // Land: every country, then the island.
  for (const c of countries.features) out.land.push(f(c.geometry, { name: c.properties.name, class: 'country' }));
  const shore: Position[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    const r = coastRadius(a);
    shore.push(km(Math.cos(a) * r, Math.sin(a) * r));
  }
  shore.push(shore[0]!);
  out.land.push(f(poly(shore), { name: 'Seed Island', class: 'island' }));

  // Land use: parks in town, fields and woods around it.
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 11;
    const cx = Math.cos(a) * r;
    const cy = Math.sin(a) * r;
    if (r > coastRadius(a) - 2.5) continue;
    const kind = r < 3 ? 'park' : rand() < 0.5 ? 'forest' : 'farm';
    const size = kind === 'park' ? 0.35 + rand() * 0.3 : 1 + rand() * 1.4;
    out.landuse.push(f(poly(blob(cx, cy, size, rand, 18)), { name: `${kind[0]!.toUpperCase()}${kind.slice(1)} ${i + 1}`, class: kind, minzoom: kind === 'park' ? 10 : 6 }));
  }

  // Water: two lakes and a river from the larger one to the sea.
  out.water.push(f(poly(blob(-4.5, 3.5, 2.6, rand, 28)), { name: 'Lake Seed', class: 'lake' }));
  out.water.push(f(poly(blob(5, 7.5, 1.1, rand, 20)), { name: 'Little Lake', class: 'lake' }));
  const river: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    river.push([-6.5 - t * 9.5 + Math.sin(t * 9) * 0.5, 2.5 - t * 4.5 + Math.cos(t * 7) * 0.4]);
  }
  out.water.push(f(line(river), { name: 'Seed River', class: 'river', minzoom: 8 }));

  // Roads. Features carry no id on purpose (`uid` is a property), the way tiles from a server
  // often arrive: highlighting a road that spans tiles needs uniqueIdProperty.
  let uid = 1000;
  const road = (points: [number, number][], name: string, cls: string, minzoom: number, ref = ''): void => {
    out.roads.push({ type: 'Feature', properties: { name, class: cls, ref, uid: uid++, minzoom }, geometry: line(points) });
  };
  const ring: [number, number][] = [];
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const r = 8.5 + 0.8 * Math.sin(2 * a + 1) + 0.4 * Math.sin(5 * a);
    ring.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  road(ring, 'Ring Road', 'motorway', 6, 'A1');
  [0.4, 1.9, 3.6, 5.2].forEach((a, k) => {
    const pts: [number, number][] = [];
    const end = coastRadius(a) - 1.2;
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const wobble = Math.sin(t * 8 + k) * 0.35;
      pts.push([Math.cos(a) * end * t - Math.sin(a) * wobble, Math.sin(a) * end * t + Math.cos(a) * wobble]);
    }
    road(pts, `Route ${k + 2}`, 'motorway', 6, `A${k + 2}`);
  });
  const names = ['Anchor', 'Beacon', 'Cove', 'Dock', 'Ember', 'Fern', 'Gull', 'Harbor', 'Isle', 'Juniper', 'Kelp', 'Lantern', 'Mast'];
  for (let i = -6; i <= 6; i++) {
    const at = i * 0.5;
    road([[-3.2, at], [3.2, at]], `${names[i + 6]} Street`, 'street', 11);
    road([[at, -3.2], [at, 3.2]], `${names[i + 6]} Avenue`, 'street', 11);
  }
  const villages: [number, number, string][] = [[7.5, -4.5, 'Dune Bay'], [-8.5, 5.5, 'North Rock'], [2.5, -9, 'Salt Flats']];
  villages.forEach(([vx, vy, name], v) => {
    for (let i = -2; i <= 2; i++) {
      road([[vx - 0.9, vy + i * 0.3], [vx + 0.9, vy + i * 0.3]], `${name} Row ${i + 3}`, 'street', 12);
      road([[vx + i * 0.3, vy - 0.9], [vx + i * 0.3, vy + 0.9]], `${name} Lane ${i + 3}`, 'street', 12);
    }
    // A road from each village to the ring.
    road([[vx, vy], [vx * 0.55, vy * 0.55], [vx * 0.3, vy * 0.3]], `${name} Road`, 'street', 9, `B${v + 1}`);
  });
  for (let k = 0; k < 6; k++) {
    let x = (rand() - 0.5) * 12;
    let y = (rand() - 0.5) * 12;
    let heading = rand() * 6;
    const pts: [number, number][] = [[x, y]];
    for (let i = 0; i < 40; i++) {
      heading += (rand() - 0.5) * 0.7;
      x += Math.cos(heading) * 0.12;
      y += Math.sin(heading) * 0.12;
      pts.push([x, y]);
    }
    road(pts, `Footpath ${k + 1}`, 'path', 13);
  }

  // Buildings: two to four lots in each block of the town and the villages.
  const lots = (bx: number, by: number, w: number, tall: number): void => {
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        if (rand() < 0.1) continue;
        const cx = bx + (i - 0.5) * w * 0.46;
        const cy = by + (j - 0.5) * w * 0.46;
        const sx = w * (0.17 + rand() * 0.07);
        const sy = w * (0.14 + rand() * 0.08);
        const r = Math.hypot(bx, by);
        const height = Math.round(tall * (0.2 + 0.8 * Math.exp(-((r / 1.6) ** 2))) * (0.4 + rand() * 0.9) + 4);
        out.buildings.push(f(poly([km(cx - sx, cy - sy), km(cx + sx, cy - sy), km(cx + sx, cy + sy), km(cx - sx, cy + sy), km(cx - sx, cy - sy)]), {
          height,
          use: height > 40 ? 'office' : rand() < 0.5 ? 'house' : 'shop',
          name: `No. ${out.buildings.length + 1}`,
        }));
      }
    }
  };
  for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) lots(i * 0.5 + 0.25, j * 0.5 + 0.25, 0.5, 95);
  for (const [vx, vy] of villages) for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) lots(vx + i * 0.3 + 0.15, vy + j * 0.3 + 0.15, 0.3, 10);

  // Places: a city, towns, villages and a few points of interest.
  const place = (x: number, y: number, name: string, cls: string, rank: number, pop: number, minzoom: number): void => {
    out.places.push(f({ type: 'Point', coordinates: km(x, y) }, { name, class: cls, rank, pop, minzoom }));
  };
  place(0, 0, 'Port Seed', 'city', 1, 48000, 0);
  for (const [vx, vy, name] of villages) place(vx, vy, name, 'town', 2, 2400, 6);
  const hamlets: [number, number, string][] = [[-4, -7, 'Gull Point'], [10, 3, 'East Quay'], [-11, -2, 'West Cove'], [4, 11, 'Kelp Bay']];
  for (const [x, y, name] of hamlets) place(x, y, name, 'village', 3, 240, 9);
  place(-1.2, 12.4, 'Beacon Lighthouse', 'poi', 4, 0, 11);
  place(11.5, -1.5, 'Airstrip', 'poi', 4, 0, 11);
  place(0.4, 0.3, 'Harbour Market', 'poi', 4, 0, 13);
  place(-4.5, 3.5, 'Lake Seed Pier', 'poi', 4, 0, 12);
  place(1.1, -1.4, 'Clock Tower', 'poi', 4, 0, 13);
  return out;
}

let source: Source | null = null;
let indexes: Record<keyof Source, GeoJSONVT> | null = null;

function build(): Record<keyof Source, GeoJSONVT> {
  source ??= generate();
  const opts = { maxZoom: MVT_MAX_ZOOM, indexMaxZoom: 6, extent: 4096, buffer: 64, tolerance: 3 };
  const index = (features: Feat[]): GeoJSONVT => new GeoJSONVT({ type: 'FeatureCollection', features } satisfies FeatureCollection<Geometry, Props>, opts);
  return {
    land: index(source.land),
    landuse: index(source.landuse),
    water: index(source.water),
    roads: index(source.roads),
    buildings: index(source.buildings),
    places: index(source.places),
  };
}

/** The source features of one layer, as GeoJSON. Examples read them to draw their own overlays. */
export function seedIsland(): Source {
  source ??= generate();
  return source;
}

/** Layers with a fixed minimum zoom; the rest filter by their features' `minzoom` property. */
const LAYER_MIN_ZOOM: Partial<Record<keyof Source, number>> = { buildings: 12 };

/** Layer metadata a TileJSON lists. */
export const VECTOR_LAYERS = [
  { id: 'land', fields: { name: 'String', class: 'String' } },
  { id: 'landuse', fields: { name: 'String', class: 'String' } },
  { id: 'water', fields: { name: 'String', class: 'String' } },
  { id: 'roads', fields: { name: 'String', class: 'String', ref: 'String', uid: 'Number' } },
  { id: 'buildings', fields: { name: 'String', use: 'String', height: 'Number' } },
  { id: 'places', fields: { name: 'String', class: 'String', rank: 'Number', pop: 'Number' } },
] as const;

function tileJson(): object {
  return {
    tilejson: '3.0.0',
    name: 'Seed Island',
    description: 'A made-up island and the world countries, cut in the browser.',
    attribution: 'Seed Island is made up. Countries: Natural Earth.',
    tiles: ['https://tiles.example/vector/{z}/{x}/{y}.pbf'],
    minzoom: 0,
    maxzoom: MVT_MAX_ZOOM,
    bounds: [-180, -85, 180, 85],
    center: [ISLAND_CENTER[0], ISLAND_CENTER[1], 10],
    vector_layers: VECTOR_LAYERS,
  };
}

/** `/vector/{z}/{x}/{y}.pbf` and `/vector/tiles.json`. */
export function serveMvt(path: string[]): Reply | null {
  if (path.length === 1 && path[0] === 'tiles.json') return { body: JSON.stringify(tileJson()), type: 'application/json' };
  const m = /^(\d+)\.pbf$/.exec(path[2] ?? '');
  const [z, x, y] = [Number(path[0]), Number(path[1]), Number(m?.[1])];
  if (path.length !== 3 || !m || ![z, x, y].every(Number.isInteger) || z < 0 || z > 22 || x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z) return null;
  indexes ??= build();
  // geojson-vt stops at its maxZoom: a deeper tile is the same data (the layer's maxZoom is 14).
  if (z > MVT_MAX_ZOOM) return { body: new Uint8Array(0), type: 'application/x-protobuf' };
  const layers: Record<string, GeoJSONVTTile> = {};
  for (const name of Object.keys(indexes) as (keyof Source)[]) {
    const min = LAYER_MIN_ZOOM[name] ?? 0;
    if (z < min) continue;
    const tile = indexes[name].getTile(z, x, y);
    if (!tile || tile.features.length === 0) continue;
    const features = tile.features.filter((feat) => ((feat.tags?.['minzoom'] as number | undefined) ?? 0) <= z);
    if (features.length === 0) continue;
    layers[name] = { ...tile, features } as GeoJSONVTTile;
  }
  return { body: fromGeojsonVt(layers, { version: 2, extent: 4096 }) as Uint8Array<ArrayBuffer>, type: 'application/x-protobuf' };
}
