// Draped roads: a DrapedFeatureCollection lays a road and house footprints over the valley terrain
import Instance from '@giro3d/giro3d/core/Instance.js';
import DrapedFeatureCollection from '@giro3d/giro3d/entities/DrapedFeatureCollection.js';
import StaticFeatureSource from '@giro3d/giro3d/sources/StaticFeatureSource.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap, makeHouses, makeRoad } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  // The source holds features (here in map coordinates); the entity follows the terrain of `target`.
  const source = new StaticFeatureSource({
    coordinateSystem: CoordinateSystem.epsg3857,
    features: [makeRoad(), ...makeHouses()],
  });
  const draped = new DrapedFeatureCollection({
    source,
    target: map,
    // Lines follow every bump of the ground, buildings sit flat at their centre's height.
    drapingMode: (f) => (f.getGeometry()?.getType() === 'LineString' ? 'per-vertex' : 'per-feature'),
    extrusionOffset: (f) => (f.get('height') as number | undefined) ?? 0,
    style: (f) =>
      f.getGeometry()?.getType() === 'LineString'
        ? { stroke: { color: '#f4d35e', lineWidth: 36, lineWidthUnits: 'world' } }
        : { fill: { color: '#e9e4d8' }, stroke: { color: '#4a4a4a', lineWidth: 2 } },
  });
  instance.add(draped);

  stage.orbit(instance, { position: [-2600, -9000, 4200], target: [0, -800, 600], spin: 0.5 });
  stage.say('DrapedFeatureCollection: StaticFeatureSource features follow the Map\'s terrain');
  return stage.dispose;
};

export default mount;
