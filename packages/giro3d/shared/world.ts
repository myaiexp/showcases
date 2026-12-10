// Natural Earth land and countries, painted on plate carrée canvases
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import countries110 from 'world-atlas/countries-110m.json';

type Land = Topology<{ land: GeometryCollection }>;
type Countries = Topology<{ countries: GeometryCollection<{ name: string }> }>;

/** Land polygons (1:50m), as GeoJSON in longitude and latitude. */
export const LAND = feature(land50 as unknown as Land, (land50 as unknown as Land).objects.land) as FeatureCollection<
  Polygon | MultiPolygon
>;

/** Country polygons (1:110m) with a `name` property, as GeoJSON in longitude and latitude. */
export const COUNTRIES = feature(
  countries110 as unknown as Countries,
  (countries110 as unknown as Countries).objects.countries,
) as FeatureCollection<Polygon | MultiPolygon, { name: string }>;

export interface WorldStyle {
  ocean?: string;
  land?: string;
  /** Country borders, drawn when set. */
  borders?: string;
  /** A 10° graticule, drawn when set. */
  graticule?: string;
}

/**
 * A `2w × w` canvas of the whole world in plate carrée (longitude -180..180 left to right,
 * latitude 90..-90 top to bottom), which is how an image covering `Extent.WGS84` is laid out.
 */
export function paintWorld(width = 2048, style: WorldStyle = {}): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = width / 2;
  const ctx = canvas.getContext('2d')!;
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, width / 4]);
  const path = geoPath(projection, ctx);
  ctx.fillStyle = style.ocean ?? '#0d2a4a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  path(LAND);
  ctx.fillStyle = style.land ?? '#5d7a3a';
  ctx.fill();
  if (style.borders) {
    const topo = countries110 as unknown as Countries;
    ctx.beginPath();
    path(mesh(topo, topo.objects.countries, (a, b) => a !== b));
    ctx.strokeStyle = style.borders;
    ctx.lineWidth = Math.max(1, width / 2048);
    ctx.stroke();
  }
  if (style.graticule) {
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = style.graticule;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  return canvas;
}
