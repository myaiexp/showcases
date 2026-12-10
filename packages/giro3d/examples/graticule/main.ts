// Graticule: a grid of lines drawn on the map surface, spaced in CRS units
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'xStep and yStep are distances in the units of the CRS: metres here' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeZenith: 45 },
    graticule: { enabled: true, xStep: 1000, yStep: 1000, thickness: 45, color: '#ffffff', opacity: 0.85 },
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (step: number): void => {
    map.graticule = { ...map.graticule, xStep: step, yStep: step };
    instance.notifyChange(map);
    stage.say(`graticule: xStep = yStep = ${step} m`);
  };
  set(1000);
  stage.slider('Step (m)', { min: 250, max: 3000, step: 250, value: 1000, onInput: set });
  if (ctx.preview) stage.every(1800, (i) => set(at([1000, 2000, 500, 3000], i)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
