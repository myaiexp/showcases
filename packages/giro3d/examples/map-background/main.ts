// Map background: backgroundColor and backgroundOpacity show where no layer paints
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture covers only the middle of the valley; the rest shows the background' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, backgroundColor: '#3a5f8a', backgroundOpacity: 1 });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ extent: new Extent(CRS, -3500, 3500, -3500, 3500), source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (patch: { color?: string; opacity?: number }): void => {
    if (patch.color) map.backgroundColor = patch.color;
    if (patch.opacity != null) map.backgroundOpacity = patch.opacity;
    instance.notifyChange(map);
    stage.say(`backgroundColor #${map.backgroundColor.getHexString()}, backgroundOpacity ${map.backgroundOpacity.toFixed(2)}`);
  };
  stage.color('Background', { value: '#3a5f8a', onInput: (color) => set({ color }) });
  stage.slider('Opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (opacity) => set({ opacity }) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set({ opacity: 0.5 + 0.5 * Math.sin(t * 0.9) }));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
