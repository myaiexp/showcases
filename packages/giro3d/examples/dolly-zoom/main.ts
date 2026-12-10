// Dolly zoom: the camera field of view and distance change together so a landmark keeps its size
import type { PerspectiveCamera } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const TARGET = { x: -1000, y: -1750, z: 400 };
const SIZE = 3600; // the width, in metres, that stays framed

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const camera = instance.view.camera as PerspectiveCamera;
  camera.far = 60000;
  const dolly = (fov: number): void => {
    camera.fov = fov;
    camera.updateProjectionMatrix();
    // distance that frames SIZE metres at this field of view
    const d = SIZE / 2 / Math.tan((fov * Math.PI) / 360);
    const dir = { x: -0.25, y: -0.85, z: 0.46 };
    camera.position.set(TARGET.x + dir.x * d, TARGET.y + dir.y * d, TARGET.z + dir.z * d);
    camera.lookAt(TARGET.x, TARGET.y, TARGET.z);
    camera.updateMatrixWorld(true);
    instance.notifyChange(camera);
    stage.say(`fov ${fov.toFixed(0)}°, camera ${(d / 1000).toFixed(1)} km away`);
  };
  dolly(45);
  stage.slider('Field of view (°)', { min: 10, max: 110, step: 1, value: 45, onInput: dolly });
  if (ctx.preview) stage.tick(instance, (_dt, t) => dolly(50 + 38 * Math.sin(t * 0.7)));
  return stage.dispose;
};

export default mount;
