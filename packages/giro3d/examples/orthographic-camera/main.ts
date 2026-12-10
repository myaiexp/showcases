// Orthographic camera: an Instance created with an OrthographicCamera shows the valley without perspective
import { OrthographicCamera } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Wheel zooms, drag pans, right-drag tilts' });
  // The camera is given to the Instance, which keeps its frustum in step with the canvas size.
  const camera = new OrthographicCamera(-6000, 6000, 3000, -3000, 1, 60000);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, camera, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const controls = stage.orbit(instance, { position: [-6000, -9000, 9000], target: [0, 0, 0], spin: 0.4 });
  stage.slider('Zoom', {
    min: 0.5, max: 4, step: 0.1, value: 1,
    onInput: (v) => {
      camera.zoom = v;
      camera.updateProjectionMatrix();
      instance.notifyChange(camera);
    },
  });
  stage.toggle('Top view', {
    checked: false,
    onChange: (on) => {
      camera.position.set(on ? 0 : -6000, on ? -1 : -9000, on ? 14000 : 9000);
      controls.update();
      instance.notifyChange(camera);
    },
  });
  stage.say('OrthographicCamera: parallel projection, zoom changes the frustum instead of the distance');
  return stage.dispose;
};

export default mount;
