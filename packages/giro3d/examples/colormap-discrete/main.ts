// Discrete colour map: a handful of colours give hard bands instead of a smooth gradient
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { at, RAMPS, VALLEY, VIEW, ramp } from '../../shared/a-valley.ts';
import type { Color } from 'three';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The number of colours in the ramp sets the number of bands' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45, hillshadeIntensity: 0.5 } });
  instance.add(map);

  const colorMap = new ColorMap({ colors: ramp(RAMPS.spectral, 6), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  const bands = (n: number): void => {
    // Assigning a new colour array rebuilds the colour map's texture.
    const colors: Color[] = ramp(RAMPS.spectral, n);
    colorMap.colors = colors;
    instance.notifyChange(map);
    stage.say(`${n} colours = ${n} bands of ${Math.round((colorMap.max - colorMap.min) / n)} m`);
  };
  stage.slider('Bands', { min: 2, max: 16, step: 1, value: 6, onInput: bands });
  if (ctx.preview) stage.every(1500, (i) => bands(at([3, 5, 8, 12, 6], i)));
  else bands(6);

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
