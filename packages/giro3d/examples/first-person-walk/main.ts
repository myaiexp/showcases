// First-person walk: FirstPersonControls turn the head with the mouse and walk with the arrow keys
import type { PerspectiveCamera } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import { FirstPersonControls } from '@giro3d/giro3d/controls/FirstPersonControls.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

/** FirstPersonControls has no dispose of its own: this one only switches itself off, for stage.own. */
class WalkControls extends FirstPersonControls {
  public dispose(): void {
    this.enabled = false;
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the view, drag to look around, arrow keys to walk' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const camera = instance.view.camera as PerspectiveCamera;
  const start = { x: -1100, y: -2800 };
  camera.position.set(start.x, start.y, heightAt(start.x, start.y) + 40);
  camera.far = 40000;
  camera.updateProjectionMatrix();
  if (ctx.preview) {
    // Cards have no input: turn on the spot.
    stage.tick(instance, (_dt, t) => {
      const a = Math.PI / 2 + Math.sin(t * 0.25) * 1.1;
      camera.up.set(0, 0, 1);
      camera.lookAt(camera.position.x + Math.cos(a) * 1000, camera.position.y + Math.sin(a) * 1000, camera.position.z + 60);
    });
  } else {
    camera.up.set(0, 0, 1);
    camera.lookAt(start.x, start.y + 1000, camera.position.z + 40);
    const walk = stage.own(new WalkControls(instance, { moveSpeed: 120, focusOnClick: true, verticalFOV: 100 }));
    walk.reset(true);
    stage.slider('Walking speed (m/s)', { min: 10, max: 600, step: 10, value: 120, onInput: (v) => { walk.options.moveSpeed = v; } });
  }
  stage.say('FirstPersonControls: moveSpeed, verticalFOV and focusOnClick');
  return stage.dispose;
};

export default mount;
