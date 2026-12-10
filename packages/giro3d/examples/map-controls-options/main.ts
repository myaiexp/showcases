// MapControls options: damping, polar angle, distance limits and panning mode of the controls behind stage.orbit
import Instance from '@giro3d/giro3d/core/Instance.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom: the sliders change the rules' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  // three.js MapControls drive the Instance's camera; Giro3D re-renders whenever they change it.
  const controls = stage.orbit(instance, { position: [-2600, -9800, 5200], target: [0, -500, 900], spin: 0.5 });
  controls.minDistance = 1000;
  controls.maxDistance = 20000;
  controls.enableDamping = !ctx.preview;
  stage.slider('Max tilt (°)', { min: 20, max: 90, step: 1, value: 82, onInput: (v) => { controls.maxPolarAngle = (v * Math.PI) / 180; } });
  stage.slider('Min distance (m)', { min: 100, max: 8000, step: 100, value: 1000, onInput: (v) => { controls.minDistance = v; } });
  stage.slider('Max distance (m)', { min: 5000, max: 40000, step: 1000, value: 20000, onInput: (v) => { controls.maxDistance = v; } });
  stage.slider('Rotate speed', { min: 0.2, max: 3, step: 0.1, value: 1, onInput: (v) => { controls.rotateSpeed = v; } });
  stage.toggle('Damping', { checked: true, onChange: (v) => { controls.enableDamping = v; } });
  stage.toggle('Screen-space panning', { checked: controls.screenSpacePanning, onChange: (v) => { controls.screenSpacePanning = v; } });
  stage.toggle('Auto-rotate', { checked: false, onChange: (v) => { controls.autoRotate = v; } });
  stage.say('MapControls: minDistance, maxDistance, maxPolarAngle, enableDamping, screenSpacePanning, autoRotate');
  return stage.dispose;
};

export default mount;
