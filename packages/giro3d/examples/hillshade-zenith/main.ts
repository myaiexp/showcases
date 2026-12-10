// Hillshade zenith: how high the sun stands, from the horizon to straight overhead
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
  const stage = createStage(el, ctx, { hint: 'Zenith 90 is overhead (flat light), a low value rakes the slopes' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeAzimuth: 300, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // The lighting options are replaced as a whole, so spread the current ones.
  const set = (v: number): void => {
    map.lighting = { ...map.lighting, hillshadeZenith: v };
    instance.notifyChange(map);
    stage.say(`lighting.hillshadeZenith = ${v.toFixed(0)}`);
  };
  set(40);
  stage.slider('hillshadeZenith', { min: 5, max: 90, step: 1, value: 40, onInput: set });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set(47 + 40 * Math.sin(t * 0.7)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.3 });
  return stage.dispose;
};

export default mount;
