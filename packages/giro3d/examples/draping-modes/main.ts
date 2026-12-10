// Draping modes: per-feature, per-vertex or none, on a trail and a 3D flight path
import { LineString } from 'ol/geom';
import Feature from 'ol/Feature';
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import DrapedFeatureCollection, { type DrapingMode } from '@giro3d/giro3d/entities/DrapedFeatureCollection.js';
import StaticFeatureSource from '@giro3d/giro3d/sources/StaticFeatureSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap, makeRoad } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  // A flat road (2D) and a flight path with its own heights (3D, XYZ), both in map coordinates.
  const road = makeRoad(260, -3000, 3000);
  const flight = new Feature(
    new LineString(
      Array.from({ length: 40 }, (_, i): [number, number, number] => [-2500 + i * 130, -2500 + i * 130, 1800 + 300 * Math.sin(i / 4)]),
    ),
  );
  let draped: DrapedFeatureCollection | null = null;
  const show = (mode: DrapingMode): void => {
    if (draped) instance.remove(draped);
    draped = new DrapedFeatureCollection({
      source: new StaticFeatureSource({ coordinateSystem: CoordinateSystem.epsg3857, features: [road.clone(), flight.clone()] }),
      target: map,
      drapingMode: mode,
      style: (f) =>
        f.getGeometry()?.getType() === 'LineString' && (f.getGeometry() as LineString).getLayout() === 'XYZ'
          ? { stroke: { color: '#ff5d73', lineWidth: 30, lineWidthUnits: 'world' } }
          : { stroke: { color: '#f4d35e', lineWidth: 30, lineWidthUnits: 'world' } },
    });
    instance.add(draped);
    stage.say(`drapingMode: '${mode}'`);
  };
  show('per-vertex');

  stage.orbit(instance, { position: [-3500, -7500, 4200], target: [0, 0, 900], spin: 0.4 });
  const modes: DrapingMode[] = ['per-vertex', 'per-feature', 'none'];
  stage.select('Draping', { options: modes.map((m) => ({ value: m, label: m })), onChange: show });
  if (ctx.preview) stage.every(2600, (i) => show(modes[(i + 1) % 3]!));
  return stage.dispose;
};

export default mount;
