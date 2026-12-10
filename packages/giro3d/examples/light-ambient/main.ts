// Ambient light: the fill light that keeps shaded slopes from going black in light-based mode
import { AmbientLight, DirectionalLight } from 'three';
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
  const stage = createStage(el, ctx, { hint: 'The sun is fixed; only the ambient light changes how dark the far slopes are' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, mode: MapLightingMode.LightBased }, castShadow: false, receiveShadow: false });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const sun = new DirectionalLight('#fff3dd', 3);
  sun.position.set(-9000, 9000, 7000);
  instance.add(sun);
  instance.add(sun.target);
  const ambient = new AmbientLight('#b4c8e0', 0.6);
  instance.add(ambient);

  const set = (v: number): void => {
    ambient.intensity = v;
    instance.notifyChange(map);
    stage.say(`AmbientLight.intensity = ${v.toFixed(2)}`);
  };
  set(0.6);
  stage.slider('Ambient', { min: 0, max: 3, step: 0.05, value: 0.6, onInput: set });
  if (ctx.preview) stage.tick(instance, (_dt, t) => set(1.2 + 1.1 * Math.sin(t * 0.8)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.3 });
  return stage.dispose;
};

export default mount;
