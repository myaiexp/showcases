// Map elevation range: Map.elevationRange keeps only the ground between two heights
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
  const stage = createStage(el, ctx, { hint: 'Ground outside the range is not drawn at all, like a slice through the mountains' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 }, elevationRange: { min: 300, max: 1200 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  let lo = 300;
  let hi = 1200;
  const set = (min: number, max: number): void => {
    map.elevationRange = { min, max };
    instance.notifyChange(map);
    stage.say(`elevationRange: ${Math.round(min)} m to ${Math.round(max)} m`);
  };
  stage.slider('From (m)', { min: 250, max: 2300, step: 10, value: lo, onInput: (v) => set((lo = v), hi) });
  stage.slider('To (m)', { min: 300, max: 2400, step: 10, value: hi, onInput: (v) => set(lo, (hi = v)) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set(250, 1300 + 900 * Math.sin(t * 0.5)));
  else set(lo, hi);

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
