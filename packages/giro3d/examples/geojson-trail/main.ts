// GeoJSON trail: GeoJSON in longitude and latitude is read with OpenLayers and draped on the valley
import GeoJSON from 'ol/format/GeoJSON.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import DrapedFeatureCollection from '@giro3d/giro3d/entities/DrapedFeatureCollection.js';
import StaticFeatureSource from '@giro3d/giro3d/sources/StaticFeatureSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

/** A small square 'hut' footprint around a lon/lat position. */
const hut = (name: string, lon: number, lat: number) => ({
  type: 'Feature' as const,
  properties: { name },
  geometry: { type: 'Polygon' as const, coordinates: [[[lon - 0.0012, lat - 0.0012], [lon + 0.0012, lat - 0.0012], [lon + 0.0012, lat + 0.0012], [lon - 0.0012, lat + 0.0012], [lon - 0.0012, lat - 0.0012]]] },
});

// A hiking trail and its huts, written in longitude/latitude: the valley sits at 0°, 0° (about 0.054° each way).
const trail = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Trail' },
      geometry: {
        type: 'LineString',
        coordinates: Array.from({ length: 160 }, (_, i) => [-0.03 + i * 0.000375 + 0.008 * Math.sin(i / 12), -0.035 + i * 0.00045]),
      },
    },
    hut('Hut A', -0.01, 0.0),
    hut('Hut B', 0.02, 0.03),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  // StaticFeatureSource expects EPSG:4326 features unless told otherwise, and reprojects them itself.
  const features = new GeoJSON().readFeatures(trail);
  const draped = new DrapedFeatureCollection({
    source: new StaticFeatureSource({ features }),
    target: map,
    extrusionOffset: (f) => (f.getGeometry()?.getType() === 'Polygon' ? 60 : 0),
    style: (f) =>
      f.getGeometry()?.getType() === 'Polygon'
        ? { fill: { color: '#ffd166' } }
        : { stroke: { color: '#ff5d73', lineWidth: 40, lineWidthUnits: 'world' } },
  });
  instance.add(draped);

  stage.orbit(instance, { position: [-2800, -8200, 4600], target: [0, 200, 700], spin: 0.5 });
  stage.say('GeoJSON (4326) → ol/format/GeoJSON → StaticFeatureSource → DrapedFeatureCollection');
  return stage.dispose;
};

export default mount;
