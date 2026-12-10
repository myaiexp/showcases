// Colour map on a colour layer: a ColorMap turns the float values of a source into colours
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { RAMPS, VALLEY, VIEW, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A ColorLayer whose source is elevation data, coloured by a gradient' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40, hillshadeIntensity: 0.6 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  const colorMap = new ColorMap({ colors: ramp(RAMPS.spectral), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation });
  stage.own(colorMap); // a colour map owns a texture
  map.addLayer(new ColorLayer({ name: 'heights', source: new HeightFunctionSource(), resolutionFactor: 1 / 2, colorMap }));

  const show = (): void => {
    instance.notifyChange(map);
    stage.say(`colorMap: ${Math.round(colorMap.min)} m (first colour) to ${Math.round(colorMap.max)} m (last colour)`);
  };
  stage.slider('Max (m)', { min: 600, max: PEAK, step: 10, value: PEAK, onInput: (v) => { colorMap.max = v; show(); } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => { colorMap.max = 1500 + 900 * Math.sin(t * 0.6); show(); });

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
