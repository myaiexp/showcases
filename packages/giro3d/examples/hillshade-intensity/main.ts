// Hillshade intensity: how dark the shade gets, from none to fully opaque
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
  const stage = createStage(el, ctx, { hint: 'At 0 the map is unshaded, at 1 the shade is as dark as it gets' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeAzimuth: 300, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // The lighting options are replaced as a whole, so spread the current ones.
  const set = (v: number): void => {
    map.lighting = { ...map.lighting, hillshadeIntensity: v };
    instance.notifyChange(map);
    stage.say(`lighting.hillshadeIntensity = ${v.toFixed(2)}`);
  };
  set(1);
  stage.slider('hillshadeIntensity', { min: 0, max: 1, step: 0.01, value: 1, onInput: set });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set(0.5 + 0.5 * Math.sin(t * 0.8)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.3 });
  return stage.dispose;
};

export default mount;
