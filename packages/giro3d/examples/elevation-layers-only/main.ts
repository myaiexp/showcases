// Elevation layers only: shade the elevation layer's colour map but leave the colour layers unshaded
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
import { RAMPS, VALLEY, VIEW, overlay, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'On: only the elevation colours are shaded and the white grid stays flat. Off: everything is shaded' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, elevationLayersOnly: true, hillshadeZenith: 35 } });
  instance.add(map);
  const colorMap = stage.own(new ColorMap({ colors: ramp(RAMPS.hypsometric), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation }));
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: overlay('grid', '#ffffff', 1024), extent: VALLEY }) }));

  const set = (only: boolean): void => {
    map.lighting = { ...map.lighting, elevationLayersOnly: only };
    instance.notifyChange(map);
    stage.say(`lighting.elevationLayersOnly = ${only}`);
  };
  set(true);
  stage.toggle('Elevation layers only', { checked: true, onChange: set });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 0));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
