// Layer colorimetry: brightness, contrast and saturation set on a single ColorLayer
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
  const stage = createStage(el, ctx, { hint: 'Brightness, contrast and saturation belong to the layer, not the map' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  const layer = new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) });
  map.addLayer(layer);

  const show = (): void => {
    instance.notifyChange(map);
    stage.say(`brightness ${layer.brightness.toFixed(2)}  contrast ${layer.contrast.toFixed(2)}  saturation ${layer.saturation.toFixed(2)}`);
  };
  stage.slider('Brightness', { min: -0.5, max: 0.5, step: 0.01, value: 0, onInput: (v) => { layer.brightness = v; show(); } });
  stage.slider('Contrast', { min: 0, max: 3, step: 0.05, value: 1, onInput: (v) => { layer.contrast = v; show(); } });
  stage.slider('Saturation', { min: 0, max: 3, step: 0.05, value: 1, onInput: (v) => { layer.saturation = v; show(); } });
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => {
      layer.saturation = 1 + 0.9 * Math.sin(t * 0.9);
      layer.contrast = 1.1 + 0.25 * Math.sin(t * 0.5);
      stage.say(`saturation ${layer.saturation.toFixed(2)}  contrast ${layer.contrast.toFixed(2)}`);
    });
  }

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
