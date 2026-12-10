// Elevation colour map: a gradient from lowest to highest ground, with a movable range
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { COMPASS_RAMP, RAMPS, VALLEY, VIEW, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Ground colour follows height; move the bounds to stretch the gradient' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.55 } });
  instance.add(map);

  // The colour map belongs to the elevation layer, which paints the terrain with it.
  const colorMap = new ColorMap({ colors: ramp(RAMPS.hypsometric), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  const show = (): void => {
    instance.notifyChange(map);
    stage.say(`ColorMapMode.Elevation: ${Math.round(colorMap.min)} m to ${Math.round(colorMap.max)} m`);
  };
  stage.slider('Min (m)', { min: 0, max: 1200, step: 10, value: LAKE_LEVEL, onInput: (v) => { colorMap.min = v; show(); } });
  stage.slider('Max (m)', { min: 800, max: PEAK, step: 10, value: PEAK, onInput: (v) => { colorMap.max = v; show(); } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => { colorMap.max = 1500 + 800 * Math.sin(t * 0.6); show(); });
  else show();

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
