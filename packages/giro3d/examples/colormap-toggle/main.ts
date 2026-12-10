// Colour map switch: ColorMap.active turns the gradient on and off without removing it
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { RAMPS, VALLEY, VIEW, aerial, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'With the colour map off the elevation layer only shapes the terrain' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  // Colour layers are drawn over the elevation colour map, so this one is made see-through.
  map.addLayer(new ColorLayer({ opacity: 0.55, source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const colorMap = new ColorMap({ colors: ramp(RAMPS.heat), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  const setActive = (on: boolean): void => {
    colorMap.active = on;
    instance.notifyChange(map);
    stage.say(`colorMap.active = ${on}`);
  };
  setActive(true);
  stage.toggle('Colour map active', { checked: true, onChange: setActive });
  if (ctx.preview) stage.every(2000, (i) => setActive(i % 2 === 1));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
