// Watchtower viewshed: a lookout on a stone tower scans the valley; green is what its watchers see
import { CylinderGeometry, Mesh, MeshStandardMaterial, Vector3, Vector4, AmbientLight, DirectionalLight } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import { Viewshed, ViewshedMode } from '@giro3d/giro3d/interactions/Viewshed.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const TOWER = { x: -700, y: -2400 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn the lookout with the slider; drag to look at the valley from anywhere' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview, false);

  const ground = heightAt(TOWER.x, TOWER.y);
  const top = ground + 80;
  const tower = new Mesh(new CylinderGeometry(7, 10, 80, 16), new MeshStandardMaterial({ color: '#e7dfcf' }));
  tower.rotation.x = Math.PI / 2;
  tower.position.set(TOWER.x, TOWER.y, ground + 40);
  tower.updateMatrixWorld(true);
  instance.add(tower);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-3000).translateY(-3000).translateZ(5000));
  instance.add(new AmbientLight('#b8c6d8', 1.4));

  const viewshed = stage.own(
    new Viewshed({
      instance,
      mode: ViewshedMode.Frustum,
      objects: [map, tower],
      origin: new Vector3(TOWER.x, TOWER.y, top),
      direction: new Vector3(0, 1, -0.08),
      frustumFov: 90,
      frustumAspect: 1.4,
      maxDistance: 5000,
      minDistance: 5,
      textureSize: ctx.preview ? 1024 : 2048,
      visibleColor: new Vector4(61, 255, 122, 0.55),
      occludedColor: new Vector4(255, 75, 92, 0.55),
    }),
  );
  const aim = (deg: number): void => {
    const a = (deg * Math.PI) / 180;
    viewshed.direction = new Vector3(Math.sin(a), Math.cos(a), -0.08);
    viewshed.render();
    stage.say(`Lookout facing ${Math.round(((deg % 360) + 360) % 360)}°: Viewshed in Frustum mode, 90° field of view, 5 km range`);
  };
  aim(0);
  // Tiles are created as the map loads and each needs the viewshed shader: render again once they are in.
  stage.after(3500, () => viewshed.render());

  stage.orbit(instance, { position: [TOWER.x - 900, TOWER.y - 1500, top + 1100], target: [TOWER.x, TOWER.y + 1500, ground - 100], spin: 0.3 });
  stage.slider('Facing (°)', { min: -90, max: 90, step: 2, value: 0, onInput: aim });
  stage.slider('Range (m)', { min: 1000, max: 8000, step: 250, value: 5000, onInput: (v) => { viewshed.maxDistance = v; viewshed.render(); } });
  if (ctx.preview) stage.every(1500, (i) => aim([-50, -20, 20, 50, 20, -20][i % 6]!));
  return stage.dispose;
};

export default mount;
