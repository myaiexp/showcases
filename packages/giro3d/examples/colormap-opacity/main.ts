// Colour map opacity: per-colour transparency in a ColorMap lets the picture below show through
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';
import { VALLEY, VIEW, ramp } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The gradient fades in with height: low ground is transparent and shows the pale map background' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, backgroundColor: '#d9dde2', lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);

  const colors = ramp(['#ffe27a', '#ff5d8f', '#7a2bff'], 64);
  // One opacity per colour: 0 for the lower half, then rising to 0.9 at the top.
  const opacities = colors.map((_, i) => (i < 32 ? 0 : 0.9 * ((i - 32) / 31)));
  const colorMap = new ColorMap({ colors, opacities, min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation });
  stage.own(colorMap);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  const show = (): void => {
    instance.notifyChange(map);
    stage.say(`opacity is 0 below ${Math.round((colorMap.min + colorMap.max) / 2)} m, up to 0.9 at ${PEAK} m`);
  };
  stage.slider('Min (m)', { min: LAKE_LEVEL, max: 1800, step: 10, value: LAKE_LEVEL, onInput: (v) => { colorMap.min = v; show(); } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => { colorMap.min = 700 + 440 * Math.sin(t * 0.6); show(); });
  else show();

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
