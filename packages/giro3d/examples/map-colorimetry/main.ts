// Map colorimetry: brightness, contrast and saturation applied to the whole map at once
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
  const stage = createStage(el, ctx, { hint: 'Unlike layer colorimetry, this adjusts everything the map shows' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, colorimetry: { brightness: 0, contrast: 1, saturation: 1 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (patch: Partial<typeof map.colorimetry>): void => {
    map.colorimetry = { ...map.colorimetry, ...patch };
    instance.notifyChange(map);
    const c = map.colorimetry;
    stage.say(`colorimetry: brightness ${c.brightness.toFixed(2)}, contrast ${c.contrast.toFixed(2)}, saturation ${c.saturation.toFixed(2)}`);
  };
  stage.slider('Brightness', { min: -0.5, max: 0.5, step: 0.01, value: 0, onInput: (brightness) => set({ brightness }) });
  stage.slider('Contrast', { min: 0, max: 3, step: 0.05, value: 1, onInput: (contrast) => set({ contrast }) });
  stage.slider('Saturation', { min: 0, max: 3, step: 0.05, value: 1, onInput: (saturation) => set({ saturation }) });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set({ saturation: 1 + 0.9 * Math.sin(t * 0.8), brightness: 0.1 * Math.sin(t * 0.4) }));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
