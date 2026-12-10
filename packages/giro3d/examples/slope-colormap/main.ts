// Slope colour map: ground coloured by steepness in degrees
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { RAMPS, VALLEY, VIEW, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Green is gentle, red is steep' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.55 } });
  instance.add(map);

  // The colour map belongs to the elevation layer, which paints the terrain with it.
  const colorMap = new ColorMap({ colors: ramp(RAMPS.slope), min: 0, max: 70, mode: ColorMapMode.Slope });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ name: 'terrain', source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  const show = (): void => {
    instance.notifyChange(map);
    stage.say(`ColorMapMode.Slope: ${colorMap.min.toFixed(0)}° (first colour) to ${colorMap.max.toFixed(0)}° (last colour)`);
  };
  stage.slider('Max slope (°)', { min: 10, max: 90, step: 1, value: 70, onInput: (v) => { colorMap.max = v; show(); } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => { colorMap.max = 55 + 25 * Math.sin(t * 0.6); show(); });
  else show();

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
