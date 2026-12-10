// Sun colour: a DirectionalLight tinted from noon white to sunset orange in light-based mode
import { AmbientLight, Color, DirectionalLight } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import { MapLightingMode } from '@giro3d/giro3d/entities/MapLightingOptions.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick any colour for the sun: the map takes the tint of the light that hits it' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, mode: MapLightingMode.LightBased }, castShadow: false, receiveShadow: false });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const sun = new DirectionalLight('#fff3dd', 3);
  sun.position.set(-9000, 7000, 3000);
  instance.add(sun);
  instance.add(sun.target);
  instance.add(new AmbientLight('#6f7f99', 0.5));

  const set = (hex: string): void => {
    sun.color.set(hex);
    instance.notifyChange(map);
    stage.say(`DirectionalLight.color = ${hex}`);
  };
  set('#fff3dd');
  stage.color('Sun colour', { value: '#fff3dd', onInput: set });
  const noon = new Color('#fff3dd');
  const dusk = new Color('#ff7a2e');
  if (ctx.preview) stage.tick(instance, (_dt, t) => set('#' + noon.clone().lerp(dusk, 0.5 + 0.5 * Math.sin(t * 0.8)).getHexString()));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.3 });
  return stage.dispose;
};

export default mount;
