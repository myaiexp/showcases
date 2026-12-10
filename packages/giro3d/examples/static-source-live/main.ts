// Static source live: features added to a StaticFeatureSource appear on the terrain at once
import Feature from 'ol/Feature';
import { Polygon } from 'ol/geom';
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import DrapedFeatureCollection from '@giro3d/giro3d/entities/DrapedFeatureCollection.js';
import StaticFeatureSource from '@giro3d/giro3d/sources/StaticFeatureSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the terrain to pitch a tent' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  const source = new StaticFeatureSource({ coordinateSystem: CoordinateSystem.epsg3857 });
  const draped = new DrapedFeatureCollection({
    source,
    target: map,
    drapingMode: 'per-feature',
    extrusionOffset: 70,
    style: { fill: { color: '#ff7b54' }, stroke: { color: '#ffffff', lineWidth: 2 } },
  });
  instance.add(draped);

  const tents: Feature[] = [];
  const pitch = (x: number, y: number): void => {
    const s = 90;
    const tent = new Feature(new Polygon([[[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s], [x - s, y - s]]]));
    tents.push(tent);
    source.addFeature(tent); // the entity updates by itself
    if (tents.length > 12) source.removeFeature(tents.shift()!);
    stage.say(`${tents.length} features in the source`);
  };
  let n = 0;
  if (ctx.preview) {
    // Cards cannot be clicked: pitch a tent every 700 ms.
    stage.every(700, () => {
      n++;
      pitch(Math.cos(n * 2.4) * 1800 + 300, Math.sin(n * 1.7) * 2200 - 400);
    });
  } else {
    instance.domElement.addEventListener(
      'click',
      (e) => {
        const hit = instance.pickObjectsAt(e, { where: [map] })[0];
        if (hit) pitch(hit.point.x, hit.point.y);
      },
      { signal: stage.signal },
    );
    stage.button('Clear', () => {
      source.clear();
      tents.length = 0;
      stage.say('Source cleared');
    });
  }

  stage.orbit(instance, { position: [-2600, -8500, 4800], target: [0, -300, 600], spin: 0.3 });
  stage.say('StaticFeatureSource.addFeature / removeFeature / clear');
  return stage.dispose;
};

export default mount;
