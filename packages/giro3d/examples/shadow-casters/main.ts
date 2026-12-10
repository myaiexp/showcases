// Shadows on the map: three.js boxes cast shadows onto the terrain, and Map.receiveShadow decides if it shows them
import { AmbientLight, BoxGeometry, DirectionalLight, Mesh, MeshStandardMaterial } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import { MapLightingMode } from '@giro3d/giro3d/entities/MapLightingOptions.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, heightAt } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Towers sit on the ground and throw shadows over it, while the sun slowly turns' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  instance.renderer.shadowMap.enabled = true;
  const map = new Map({
    extent: VALLEY,
    lighting: { enabled: true, mode: MapLightingMode.LightBased },
    castShadow: true,
    receiveShadow: true,
  });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Towers 1 km tall standing on the valley floor, as plain three.js meshes.
  const geometry = stage.own(new BoxGeometry(220, 220, 1000));
  const material = stage.own(new MeshStandardMaterial({ color: '#e8e0d0' }));
  for (const [x, y] of [[-600, -1500], [300, -400], [-100, 900], [700, 2400]] as const) {
    const tower = new Mesh(geometry, material);
    tower.position.set(x, y, heightAt(x, y) + 450);
    tower.castShadow = true;
    tower.updateMatrixWorld();
    instance.add(tower);
  }

  const sun = new DirectionalLight('#fff3dd', 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -9000;
  cam.right = cam.top = 9000;
  cam.near = 1000;
  cam.far = 40000;
  instance.add(sun);
  instance.add(sun.target);
  instance.add(new AmbientLight('#9db4d0', 0.7));

  stage.tick(instance, (_dt, t) => {
    const a = 0.9 + Math.sin(t * 0.25) * 0.7;
    sun.position.set(15000 * Math.cos(a), 15000 * Math.sin(a) * 0.6, 7000);
    sun.updateMatrixWorld();
  });

  const set = (on: boolean): void => {
    map.receiveShadow = on;
    instance.notifyChange(map);
    stage.say(`Map.receiveShadow = ${on}`);
  };
  set(true);
  stage.toggle('Map receives shadows', { checked: true, onChange: set });

  stage.orbit(instance, { position: [-2500, -6500, 3500], target: [0, 200, 600], spin: 0 });
  return stage.dispose;
};

export default mount;
