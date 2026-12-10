// One impulse on a plank: off-centre hits add spin; the offset is a slider
import * as THREE from 'three';
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 9], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.05,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const plank = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.8, 0.2, 0.5], density: 200 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [-4, 0.2, 0],
    friction: 0.05,
    linearDamping: 0.2,
    angularDamping: 0.2,
  });
  stage.view(world, plank, { color: 0xff8ad8 });
  const dot = stage.add(new THREE.Mesh(new THREE.SphereGeometry(0.14), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })));
  dot.renderOrder = 10;

  let offset = 0.9; // fraction of the half length, along the plank
  const hit = (): void => {
    const b = rigidBody.get(world, plank.id)!;
    rigidBody.setTransform(world, b, [-4, 0.2, 0], quat.create(), true);
    rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    // The push goes along z, applied at a point on the plank: addImpulseAtPosition takes a world position.
    const point = vec3.fromValues(b.position[0] + offset * 1.8, 0.2, 0);
    if (offset === 0) rigidBody.addImpulse(world, b, [0, 0, 220]);
    else rigidBody.addImpulseAtPosition(world, b, [0, 0, 220], point);
    dot.position.set(point[0], point[1], point[2] - 0.55);
  };
  hit();
  stage.every(3500, () => {
    if (stage.preview) offset = offset === 0.9 ? 0 : 0.9;
    hit();
  });
  stage.slider('hit offset', { min: -1, max: 1, step: 0.1, value: offset, onInput: (v) => ((offset = v), hit()) });
  stage.button('hit again', hit);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const w = rigidBody.get(world, plank.id)!.motionProperties.angularVelocity[1];
    stage.say(`${offset === 0 ? 'addImpulse (centre)' : 'addImpulseAtPosition'}   spin ${w.toFixed(2)} rad/s`);
  });
  return stage.dispose;
};

export default mount;
