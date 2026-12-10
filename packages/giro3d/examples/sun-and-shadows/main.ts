// Sun and shadows: light-based shading with a moving three.js sun whose shadows sweep the valley
import { AmbientLight, DirectionalLight } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import { MapLightingMode } from '@giro3d/giro3d/entities/MapLightingOptions.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, VALLEY } from '../../shared/terrain.ts';
import { paintValley } from '../../shared/imagery.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#8fb0c8' }));
  instance.renderer.shadowMap.enabled = true;

  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, mode: MapLightingMode.LightBased },
    castShadow: true,
    receiveShadow: true,
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: paintValley(1024), extent: VALLEY }) }));

  const sun = new DirectionalLight('#fff3dd', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -9000;
  cam.right = cam.top = 9000;
  cam.near = 1000;
  cam.far = 40000;
  instance.add(sun);
  instance.add(sun.target);
  instance.add(new AmbientLight('#9db4d0', 0.6));

  stage.tick(instance, (_dt, t) => {
    const a = t * 0.15;
    sun.position.set(15000 * Math.cos(a), 15000 * Math.sin(a), 6000 + 4000 * Math.sin(a * 0.5) ** 2);
    sun.updateMatrixWorld();
  });

  stage.orbit(instance, { position: [-1500, -11000, 7000], target: [0, 0, 600], spin: 0 });
  stage.say('MapLightingMode.LightBased: a three.js DirectionalLight shades the map and casts its shadows');
  return stage.dispose;
};

export default mount;
