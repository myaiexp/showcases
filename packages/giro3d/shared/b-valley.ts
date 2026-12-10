// The sample valley as a ready Map, plus road and house features along its river
//
// Sample data for the examples that put things on the valley (draped features, analysis, shapes):
// the Map is the same one the Showcase builds, the features are generated in code.
import Feature from 'ol/Feature';
import { LineString, Polygon } from 'ol/geom';
import type Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import { HeightFunctionSource, VALLEY } from './terrain.ts';
import { paintValley } from './imagery.ts';

let cache: { size: number; canvas: HTMLCanvasElement } | null = null;

/** Adds the hillshaded valley Map (elevation + aerial colour) to `instance` and returns it. */
export function addValleyMap(instance: Instance, preview: boolean, lighting = true): Map {
  const size = preview ? 384 : 768;
  if (cache?.size !== size) cache = { size, canvas: paintValley(size) };
  const map = new Map({
    extent: VALLEY,
    lighting: lighting ? { enabled: true, hillshadeAzimuth: 300, hillshadeZenith: 35, zFactor: 1.4 } : undefined,
  });
  void instance.add(map);
  map.addLayer(new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: cache.canvas, extent: VALLEY }) }));
  return map;
}

/** x of the river's course at y (the valley road runs beside it). */
function riverX(y: number): number {
  return 900 * Math.sin(y / 1700) + 500 * Math.sin(y / 650 + 1);
}

/** A road beside the river from south to north: a LineString in map coordinates (`name`). */
export function makeRoad(offset = 140, from = -5200, to = 5200): Feature<LineString> {
  const pts: [number, number][] = [];
  for (let y = from; y <= to; y += 120) pts.push([riverX(y) + offset, y]);
  const f = new Feature(new LineString(pts));
  f.set('name', 'Valley road');
  return f;
}

/** Square house footprints along the road (`name`, `height`), 120 m wide so they read from afar. */
export function makeHouses(count = 24): Feature<Polygon>[] {
  const out: Feature<Polygon>[] = [];
  for (let k = 0; k < count; k++) {
    const y = -4600 + (k / count) * 9000 + (k % 3) * 60;
    const x = riverX(y) + (k % 2 === 0 ? 330 : -150);
    const s = 110;
    const f = new Feature(new Polygon([[[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]]]));
    f.setProperties({ name: `House ${k + 1}`, height: 50 + (k % 4) * 25 });
    out.push(f);
  }
  return out;
}

/** A spot of the valley floor for measurement examples: centre and a camera start for `stage.orbit`. */
export const SPOT = { x: -1000, y: -1750 };

/** Camera start looking at SPOT from the south, `near` scales the distance. */
export function spotView(z: number, near = 1): { position: [number, number, number]; target: [number, number, number] } {
  return {
    position: [SPOT.x - 150 * near, SPOT.y - 520 * near, z + 330 * near],
    target: [SPOT.x, SPOT.y, z],
  };
}
