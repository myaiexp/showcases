// Contour lines: main and secondary lines at set height intervals, from Map.contourLines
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
  const stage = createStage(el, ctx, { hint: 'Thick lines every main interval, thin ones every secondary interval' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.6 },
    contourLines: { enabled: true, interval: 200, secondaryInterval: 50, color: '#ffe9b0', thickness: 1.6, opacity: 0.9 },
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (interval: number): void => {
    map.contourLines = { ...map.contourLines, interval, secondaryInterval: interval / 4 };
    instance.notifyChange(map);
    stage.say(`contourLines: interval ${interval} m, secondaryInterval ${interval / 4} m`);
  };
  set(200);
  stage.slider('Interval (m)', { min: 40, max: 600, step: 20, value: 200, onInput: set });
  if (ctx.preview) stage.every(1800, (i) => set(at([200, 400, 100, 300], i)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
