// Vector source from GeoJSON: an in-memory GeoJSON object in longitude and latitude, reprojected for the map
import GeoJSON from 'ol/format/GeoJSON.js';
import { Fill, Stroke, Style } from 'ol/style.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import VectorSource from '@giro3d/giro3d/sources/VectorSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

// The valley is about 0.1 degrees across: these coordinates are degrees around its centre.
const geojson = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { name: 'north field' }, geometry: { type: 'Polygon', coordinates: [[[-0.04, 0.02], [0.03, 0.025], [0.035, 0.045], [-0.03, 0.04], [-0.04, 0.02]]] } },
    { type: 'Feature', properties: { name: 'river road' }, geometry: { type: 'LineString', coordinates: [[-0.045, -0.04], [-0.01, -0.01], [0.01, 0.005], [0.04, -0.02]] } },
    { type: 'Feature', properties: { name: 'camp' }, geometry: { type: 'Polygon', coordinates: [[[0.01, -0.035], [0.03, -0.035], [0.03, -0.02], [0.01, -0.02], [0.01, -0.035]]] } },
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The GeoJSON stays in EPSG:4326; dataProjection tells Giro3D to reproject it to the map CRS' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const source = new VectorSource({
    data: { content: geojson, format: new GeoJSON() },
    dataProjection: CoordinateSystem.epsg4326,
    style: new Style({ fill: new Fill({ color: 'rgba(255, 210, 58, 0.5)' }), stroke: new Stroke({ color: '#ff3d81', width: 6 }) }),
  });
  map.addLayer(new ColorLayer({ name: 'geojson', source }));

  stage.say('VectorSource({ data: { content, format: new GeoJSON() }, dataProjection: EPSG:4326 })');
  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
