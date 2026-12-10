// Feature lines: streets and a bus route as LineStrings, with widths in pixels or in metres
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeRoute, makeStreets } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  let units: 'pixels' | 'world' = 'world';
  const make = (): FeatureCollection =>
    new FeatureCollection({
      source: new VectorSource({ features: [...makeStreets(), makeRoute()] }),
      extent: TOWN,
      minLevel: 0,
      maxLevel: 0,
      style: (f) =>
        f.get('main') === true
          ? { stroke: { color: '#ffd23f', lineWidth: units === 'world' ? 12 : 4, lineWidthUnits: units } }
          : f.get('name') === 'Line 7'
            ? { stroke: { color: '#ff4d6d', lineWidth: units === 'world' ? 9 : 5, lineWidthUnits: units, renderOrder: 2 } }
            : { stroke: { color: '#f4f1e6', lineWidth: units === 'world' ? 5 : 2, lineWidthUnits: units } },
    });
  const lines = make();
  instance.add(lines);

  stage.orbit(instance, TOWN_VIEW);
  const apply = (u: 'pixels' | 'world'): void => {
    units = u;
    lines.updateStyles();
  };
  stage.select('Line width in', {
    options: [{ value: 'world', label: 'metres (world)' }, { value: 'pixels', label: 'pixels' }],
    onChange: apply,
  });
  if (ctx.preview) stage.every(3000, (i) => apply(i % 2 === 0 ? 'pixels' : 'world'));
  void lines;
  stage.say('stroke.lineWidthUnits: "world" lines shrink with distance, "pixels" lines keep their width');
  return stage.dispose;
};

export default mount;
