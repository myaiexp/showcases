// Camera tour: the camera follows a closed curve over the valley, always looking ahead and down
import { CatmullRomCurve3, Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the tour off to take the controls' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const loop = new CatmullRomCurve3(
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 3800;
      const y = Math.sin(a) * 3000 - 600;
      return new Vector3(x, y, heightAt(x, y) + 900 + 300 * Math.sin(a * 2));
    }),
    true,
  );
  const camera = instance.view.camera;
  const controls = stage.orbit(instance, { position: [0, -9000, 4000], target: [0, 0, 500], spin: 0 });
  let touring = true;
  let speed = 0.02;
  let u = 0;
  const ahead = new Vector3();
  stage.tick(instance, (dt) => {
    if (!touring) return;
    u = (u + dt * speed) % 1;
    loop.getPointAt(u, camera.position);
    loop.getPointAt((u + 0.03) % 1, ahead);
    ahead.z -= 700;
    camera.lookAt(ahead);
    controls.target.copy(ahead);
  });
  stage.toggle('Tour', { checked: true, onChange: (v) => { touring = v; controls.enabled = !v; } });
  stage.slider('Speed', { min: 0.005, max: 0.08, step: 0.005, value: speed, onInput: (v) => { speed = v; } });
  controls.enabled = !ctx.preview && !touring;
  stage.say('CatmullRomCurve3 + stage.tick: a closed fly-over with the camera looking ahead');
  return stage.dispose;
};

export default mount;
