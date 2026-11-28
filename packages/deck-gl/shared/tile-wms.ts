// WMS route: capabilities, painted GetMap images and GetFeatureInfo text
import type { Geometry, Position } from 'geojson';
import { pngFromDrawing, type Reply } from './tile-server.ts';
import { seedIsland } from './tile-mvt.ts';
import { terrainHeight, tint } from './tile-terrain.ts';
import { TERRAIN_BOUNDS } from './geo-layers-art.ts';
import { countries } from './world.ts';

/**
 * https://tiles.example/wms answers like a WMS 1.3.0 server: GetCapabilities lists the layers
 * below, GetMap paints the ones in LAYERS for the bounding box asked (EPSG:4326 or EPSG:3857)
 * on a transparent background, and GetFeatureInfo says what lies under a pixel.
 */
export interface WmsLayerInfo {
  name: string;
  title: string;
  abstract: string;
}

export const WMS_LAYERS: readonly WmsLayerInfo[] = [
  { name: 'land', title: 'Land', abstract: 'Countries, filled' },
  { name: 'borders', title: 'Borders', abstract: 'Country outlines' },
  { name: 'graticule', title: 'Graticule', abstract: 'Lines of longitude and latitude' },
  { name: 'relief', title: 'Relief', abstract: 'A made-up massif, tinted by height' },
  { name: 'seed-island', title: 'Seed Island', abstract: 'A made-up island with two lakes' },
];

const R = 6378137;
const D2R = Math.PI / 180;

function capabilities(): string {
  const layers = WMS_LAYERS.map(
    (l) => `<Layer queryable="1"><Name>${l.name}</Name><Title>${l.title}</Title><Abstract>${l.abstract}</Abstract></Layer>`,
  ).join('');
  const op = (name: string, format: string): string =>
    `<${name}><Format>${format}</Format><DCPType><HTTP><Get><OnlineResource xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="https://tiles.example/wms?"/></Get></HTTP></DCPType></${name}>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<WMS_Capabilities version="1.3.0" xmlns="http://www.opengis.net/wms">
<Service><Name>WMS</Name><Title>Seed Maps</Title><Abstract>A pretend map service answered by the page itself.</Abstract>
<KeywordList><Keyword>pretend</Keyword><Keyword>deck.gl</Keyword></KeywordList><Fees>none</Fees><AccessConstraints>none</AccessConstraints></Service>
<Capability><Request>${op('GetCapabilities', 'text/xml')}${op('GetMap', 'image/png')}${op('GetFeatureInfo', 'text/plain')}</Request>
<Exception><Format>XML</Format></Exception>
<Layer><Title>Seed Maps</Title><CRS>EPSG:4326</CRS><CRS>EPSG:3857</CRS>
<EX_GeographicBoundingBox><westBoundLongitude>-180</westBoundLongitude><eastBoundLongitude>180</eastBoundLongitude><southBoundLatitude>-85</southBoundLatitude><northBoundLatitude>85</northBoundLatitude></EX_GeographicBoundingBox>
${layers}</Layer></Capability></WMS_Capabilities>`;
}

/** Maps longitude, latitude to image pixels for the bounding box and CRS of a request. */
type Project = (lng: number, lat: number) => [number, number];

interface Frame {
  width: number;
  height: number;
  project: Project;
  /** Inverse of `project`: pixel to [lng, lat]. */
  unproject: (x: number, y: number) => [number, number];
  /** Longitude range covered, for deciding which wrapped copies to draw. */
  lngRange: [number, number];
}

function frameFor(q: Map<string, string>): Frame | null {
  const width = Number(q.get('WIDTH'));
  const height = Number(q.get('HEIGHT'));
  const bbox = (q.get('BBOX') ?? '').split(',').map(Number);
  const crs = (q.get('CRS') ?? q.get('SRS') ?? '').toUpperCase();
  if (!(width > 0 && height > 0 && width <= 4096 && height <= 4096) || bbox.length !== 4 || bbox.some((v) => !Number.isFinite(v))) return null;
  const [a = 0, b = 0, c = 0, d = 0] = bbox;
  if (crs === 'EPSG:4326') {
    // 1.3.0 orders EPSG:4326 as latitude, longitude; 1.1.1 as longitude, latitude.
    const latFirst = (q.get('VERSION') ?? '1.3.0') >= '1.3';
    const [south, west, north, east] = latFirst ? [a, b, c, d] : [b, a, d, c];
    return {
      width,
      height,
      project: (lng, lat) => [((lng - west) / (east - west)) * width, ((north - lat) / (north - south)) * height],
      unproject: (x, y) => [west + (x / width) * (east - west), north - (y / height) * (north - south)],
      lngRange: [west, east],
    };
  }
  if (crs === 'EPSG:3857') {
    const my = (lat: number): number => R * Math.log(Math.tan(Math.PI / 4 + (Math.max(-85.05, Math.min(85.05, lat)) * D2R) / 2));
    return {
      width,
      height,
      project: (lng, lat) => [((lng * D2R * R - a) / (c - a)) * width, ((d - my(lat)) / (d - b)) * height],
      unproject: (x, y) => {
        const mx = a + (x / width) * (c - a);
        const yy = d - (y / height) * (d - b);
        return [(mx / R) / D2R, (2 * Math.atan(Math.exp(yy / R)) - Math.PI / 2) / D2R];
      },
      lngRange: [(a / R) / D2R, (c / R) / D2R],
    };
  }
  return null;
}

type Context = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

function rings(geometry: Geometry): Position[][] {
  if (geometry.type === 'Polygon') return geometry.coordinates;
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat();
  return [];
}

/** The longitude offsets (multiples of 360) whose copy of the world touches the frame. */
function wraps(frame: Frame): number[] {
  const [w, e] = frame.lngRange;
  const out: number[] = [];
  // Copy k spans longitudes -180 to 190 (a ring or two runs past the antimeridian), shifted by 360 * k.
  for (let k = -2; k <= 2; k++) if (e > k * 360 - 190 && w < k * 360 + 190) out.push(k * 360);
  return out;
}

function tracePolygons(g: Context, frame: Frame, polygons: Geometry[], shift: number): Path2D {
  const path = new Path2D();
  for (const geometry of polygons) {
    for (const ring of rings(geometry)) {
      ring.forEach(([lng = 0, lat = 0], i) => {
        const [x, y] = frame.project(lng + shift, lat);
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      });
      path.closePath();
    }
  }
  return path;
}

function paintLayer(g: Context, frame: Frame, layer: string): void {
  const { width, height } = frame;
  if (layer === 'land' || layer === 'borders') {
    const geoms = countries.features.map((f) => f.geometry);
    for (const shift of wraps(frame)) {
      const path = tracePolygons(g, frame, geoms, shift);
      if (layer === 'land') {
        g.fillStyle = 'rgba(78, 112, 92, 0.92)';
        g.fill(path, 'evenodd');
      } else {
        g.strokeStyle = 'rgba(235, 240, 255, 0.85)';
        g.lineWidth = 1.2;
        g.stroke(path);
      }
    }
  } else if (layer === 'graticule') {
    const [west, north] = frame.unproject(0, 0);
    const [east, south] = frame.unproject(width, height);
    const span = Math.max(Math.abs(east - west), Math.abs(north - south));
    // The finest spacing that keeps about a dozen lines or fewer in view.
    const step = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 45, 90].find((s) => span / s <= 12) ?? 90;
    g.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    g.fillStyle = 'rgba(255, 255, 255, 0.85)';
    g.font = '11px sans-serif';
    g.lineWidth = 1;
    g.beginPath();
    for (let lng = Math.ceil(west / step) * step; lng <= east; lng += step) {
      const x = Math.round(frame.project(lng, 0)[0]) + 0.5;
      g.moveTo(x, 0);
      g.lineTo(x, height);
    }
    for (let lat = Math.ceil(Math.min(south, north) / step) * step; lat <= Math.max(south, north); lat += step) {
      const y = Math.round(frame.project(0, lat)[1]) + 0.5;
      g.moveTo(0, y);
      g.lineTo(width, y);
    }
    g.stroke();
    for (let lng = Math.ceil(west / step) * step; lng <= east; lng += step) g.fillText(`${+lng.toFixed(2)}°`, frame.project(lng, 0)[0] + 3, 12);
    for (let lat = Math.ceil(Math.min(south, north) / step) * step; lat <= Math.max(south, north); lat += step) g.fillText(`${+lat.toFixed(2)}°`, 3, frame.project(0, lat)[1] - 3);
  } else if (layer === 'relief') {
    const [w, s, e, n] = TERRAIN_BOUNDS;
    const [x0, y1] = frame.project(w, s);
    const [x1, y0] = frame.project(e, n);
    const [px0, px1] = [Math.max(0, Math.floor(x0)), Math.min(width, Math.ceil(x1))];
    const [py0, py1] = [Math.max(0, Math.floor(y0)), Math.min(height, Math.ceil(y1))];
    if (px1 <= px0 || py1 <= py0) return;
    const image = g.createImageData(px1 - px0, py1 - py0);
    for (let py = py0; py < py1; py++) {
      for (let px = px0; px < px1; px++) {
        const [lng, lat] = frame.unproject(px + 0.5, py + 0.5);
        const h = terrainHeight(lng, lat);
        if (h < 5) continue;
        const [r, g, b] = tint(h);
        const o = ((py - py0) * (px1 - px0) + (px - px0)) * 4;
        image.data[o] = r;
        image.data[o + 1] = g;
        image.data[o + 2] = b;
        image.data[o + 3] = 240;
      }
    }
    // putImageData would replace the pixels below, holes included: draw it over them instead.
    const layerCanvas = new OffscreenCanvas(image.width, image.height);
    layerCanvas.getContext('2d')!.putImageData(image, 0, 0);
    g.drawImage(layerCanvas, px0, py0);
  } else if (layer === 'seed-island') {
    const island = seedIsland();
    const shore = island.land.filter((f) => f.properties['class'] === 'island').map((f) => f.geometry);
    g.fillStyle = 'rgba(214, 190, 120, 0.95)';
    g.fill(tracePolygons(g, frame, shore, 0));
    g.fillStyle = 'rgba(64, 120, 190, 0.95)';
    g.fill(tracePolygons(g, frame, island.water.filter((f) => f.geometry.type === 'Polygon').map((f) => f.geometry), 0));
  }
}

function getMap(q: Map<string, string>): Promise<Blob> | null {
  const frame = frameFor(q);
  const layers = (q.get('LAYERS') ?? '').split(',').filter((l) => WMS_LAYERS.some((info) => info.name === l));
  if (!frame || layers.length === 0) return null;
  return pngFromDrawing(frame.width, frame.height, (g) => {
    for (const layer of layers) paintLayer(g, frame, layer);
  });
}

function inRing(lng: number, lat: number, ring: Position[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi = 0, yi = 0] = ring[i]!;
    const [xj = 0, yj = 0] = ring[j]!;
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function featureInfo(q: Map<string, string>): string | null {
  const frame = frameFor(q);
  const [x, y] = [Number(q.get('I') ?? q.get('X')), Number(q.get('J') ?? q.get('Y'))];
  if (!frame || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const [rawLng, lat] = frame.unproject(x, y);
  const lng = ((((rawLng + 180) % 360) + 360) % 360) - 180;
  const hit = countries.features.find((f) => rings(f.geometry).some((r) => inRing(lng, lat, r) || inRing(lng + 360, lat, r) || inRing(lng - 360, lat, r)));
  const height = terrainHeight(lng, lat);
  const lines = [`Position: ${lng.toFixed(3)}, ${lat.toFixed(3)}`, `Country: ${hit ? hit.properties.name : 'none (open sea)'}`];
  if (height >= 5) lines.push(`Relief: ${Math.round(height)} m`);
  return lines.join('\n');
}

/** `/wms?SERVICE=WMS&REQUEST=GetCapabilities | GetMap | GetFeatureInfo`. */
export async function serveWms(path: string[], url: URL): Promise<Reply | null> {
  if (path.length > 0) return null;
  const q = new Map([...url.searchParams].map(([k, v]) => [k.toUpperCase(), v]));
  const request = (q.get('REQUEST') ?? '').toLowerCase();
  const exception = (code: string, text: string): Reply => ({
    body: `<?xml version="1.0" encoding="UTF-8"?><ServiceExceptionReport version="1.3.0"><ServiceException code="${code}">${text}</ServiceException></ServiceExceptionReport>`,
    type: 'text/xml',
    status: 400,
  });
  if (request === 'getcapabilities') return { body: capabilities(), type: 'text/xml' };
  if (request === 'getmap') {
    const png = getMap(q);
    return png ? { body: await png, type: 'image/png' } : exception('InvalidParameterValue', 'GetMap needs LAYERS, BBOX, CRS, WIDTH and HEIGHT');
  }
  if (request === 'getfeatureinfo') {
    const text = featureInfo(q);
    return text ? { body: text, type: 'text/plain' } : exception('InvalidParameterValue', 'GetFeatureInfo needs BBOX, CRS, WIDTH, HEIGHT, I and J');
  }
  return exception('OperationNotSupported', `${request} is not supported`);
}
