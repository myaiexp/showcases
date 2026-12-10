// Hiding the elevation layer: the map goes flat and loses its min and max
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The elevation layer is just a layer: switch it off and the terrain is gone' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  const terrain = new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4 });
  map.addLayer(terrain);
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (on: boolean): void => {
    terrain.visible = on;
    instance.notifyChange(map);
    const mm = map.getElevationMinMax();
    stage.say(`terrain.visible = ${on}; getElevationMinMax() = ${Math.round(mm.min)}..${Math.round(mm.max)}`);
  };
  set(true);
  stage.toggle('Elevation layer', { checked: true, onChange: set });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 1));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
