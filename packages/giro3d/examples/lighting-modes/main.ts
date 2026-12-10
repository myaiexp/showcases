// Lighting modes: the simple hillshade model next to light-based shading from three.js lights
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
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const MODES = [
  { value: MapLightingMode.Hillshade, label: 'Hillshade' },
  { value: MapLightingMode.LightBased, label: 'LightBased' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hillshade ignores scene lights; LightBased uses the lights below' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, mode: MapLightingMode.Hillshade, hillshadeAzimuth: 300, hillshadeZenith: 40 }, castShadow: false, receiveShadow: false });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Lights for the light-based mode: a sun in the north-west and some sky light.
  const sun = new DirectionalLight('#fff3dd', 3);
  sun.position.set(-9000, 9000, 9000);
  instance.add(sun);
  instance.add(sun.target);
  instance.add(new AmbientLight('#9db4d0', 0.6));

  const set = (mode: MapLightingMode, label: string): void => {
    map.lighting = { ...map.lighting, mode };
    instance.notifyChange(map);
    stage.say(`lighting.mode = MapLightingMode.${label}`);
  };
  set(MapLightingMode.Hillshade, 'Hillshade');
  stage.select('Mode', { options: MODES, value: MapLightingMode.Hillshade, onChange: (m) => set(m, MODES.find((x) => x.value === m)!.label) });
  if (ctx.preview) stage.every(2200, (i) => set(at(MODES, i).value, at(MODES, i).label));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
