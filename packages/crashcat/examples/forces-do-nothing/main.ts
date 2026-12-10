// Forces that do nothing: the same upward force on a static, a kinematic, a heavy and a light body
import * as THREE from 'three';
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 12], target: [0, 2.2, 0], spin: 0, hint: 'Force sets the push, in newtons, applied every step.' });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [6, 0.5, 2] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  stage.view(world, ground, { color: 0xd9d4c7 });

  const cases = [
    { label: 'STATIC', motionType: MotionType.STATIC, layer: STATIC, density: 1000 },
    { label: 'KINEMATIC', motionType: MotionType.KINEMATIC, layer: MOVING, density: 1000 },
    { label: 'DYNAMIC 5 t', motionType: MotionType.DYNAMIC, layer: MOVING, density: 9800 },
    { label: 'DYNAMIC 512 kg', motionType: MotionType.DYNAMIC, layer: MOVING, density: 1000 },
  ];
  const ids = cases.map((c, i) => {
    const x = (i - 1.5) * 2.6;
    const body = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.4, 0.4, 0.4], density: c.density }),
      motionType: c.motionType,
      objectLayer: c.layer,
      position: [x, 0.4, 0],
    });
    stage.view(world, body, { color: [0x8a8f9c, 0x6c8cff, 0x3a3f4a, 0xffb347][i] });
    if (!stage.preview) stage.label(c.label, () => [x, body.position[1] + 0.9, 0]);
    stage.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, -0.05, 0.8), 0.9, 0xffe066, 0.25, 0.15));
    return body.id;
  });

  // Weight is m·g: about 5 kN for the 512 kg box, 50 kN for the 5 t one.
  let force = 12000;
  stage.slider('Force', { min: 0, max: 80000, step: 1000, value: force, format: (v) => `${(v / 1000).toFixed(0)} kN`, onInput: (v) => (force = v) });
  stage.every(5000, () => {
    for (const id of ids) {
      const body = rigidBody.get(world, id)!;
      if (body.motionType === MotionType.DYNAMIC) rigidBody.setPosition(world, body, [body.position[0], 0.4, 0], true);
    }
  });

  stage.tick((dt) => {
    // addForce only acts on dynamic bodies, and it is cleared after every step, so it is added again each frame.
    for (const id of ids) rigidBody.addForce(world, rigidBody.get(world, id)!, [0, force, 0], true);
    updateWorld(world, undefined, dt);
    stage.say(`${(force / 1000).toFixed(0)} kN up on all four: static and kinematic ignore it, the heavy box needs more than its weight`);
  });
  return stage.dispose;
};

export default mount;
