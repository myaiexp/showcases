// Aggregate feature sources: two StaticFeatureSources behind one AggregateFeatureSource
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import DrapedFeatureCollection from '@giro3d/giro3d/entities/DrapedFeatureCollection.js';
import AggregateFeatureSource from '@giro3d/giro3d/sources/AggregateFeatureSource.js';
import StaticFeatureSource from '@giro3d/giro3d/sources/StaticFeatureSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap, makeHouses, makeRoad } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  const coordinateSystem = CoordinateSystem.epsg3857;
  const roads = new StaticFeatureSource({ coordinateSystem, features: [makeRoad(140), makeRoad(-420)] });
  const houses = new StaticFeatureSource({ coordinateSystem, features: makeHouses(18) });
  // One source for the entity, however many sources feed it.
  const source = new AggregateFeatureSource({ sources: [roads, houses] });
  const draped = new DrapedFeatureCollection({
    source,
    target: map,
    drapingMode: (f) => (f.getGeometry()?.getType() === 'LineString' ? 'per-vertex' : 'per-feature'),
    extrusionOffset: (f) => (f.get('height') as number | undefined) ?? 0,
    style: (f) =>
      f.getGeometry()?.getType() === 'LineString'
        ? { stroke: { color: '#ffd166', lineWidth: 32, lineWidthUnits: 'world' } }
        : { fill: { color: '#ef476f' } },
  });
  instance.add(draped);

  stage.orbit(instance, { position: [-2400, -8800, 4400], target: [0, -600, 600], spin: 0.5 });
  stage.say('AggregateFeatureSource: roads from one source, houses from another, one entity');
  return stage.dispose;
};

export default mount;
