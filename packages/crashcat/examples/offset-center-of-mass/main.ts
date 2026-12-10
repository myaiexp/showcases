// A tall box with a lowered centre of mass rights itself
// a plain one falls flat
import * as THREE from 'three';
import { box, MotionType, offsetCenterOfMass, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 11], target: [0, 1.6, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.6,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const tall = (): ReturnType<typeof box.create> => box.create({ halfExtents: [0.5, 2, 0.5] });
  // The collision geometry stays where it is; only the centre of mass moves, 1.5 m down.
  const weighted = offsetCenterOfMass.create({ shape: tall(), offset: [0, -1.5, 0] });
  const items = [
    { x: -3, shape: tall(), color: 0xff6b6b },
    { x: 3, shape: weighted, color: 0x7bd88f },
  ];
  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], 0.7);
  const ids = items.map((it) => {
    const body = rigidBody.create(world, {
      shape: it.shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [it.x, 2.4, 0],
      quaternion: tilt,
      friction: 0.6,
      angularDamping: 0.3,
    });
    stage.view(world, body, { color: it.color });
    return body.id;
  });
  const dot = stage.add(new THREE.Mesh(new THREE.SphereGeometry(0.2), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })));
  dot.renderOrder = 10;

  const reset = (): void =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [items[i]!.x, 2.4, 0], tilt, true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    });
  stage.every(6000, reset);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    dot.position.set(...rigidBody.get(world, ids[1]!)!.centerOfMassPosition); // where the weighted box's mass is
  });
  stage.say(stage.preview ? 'plain  |  offsetCenterOfMass (dot)' : 'plain box   |   offsetCenterOfMass.create({ shape, offset: [0, -1.5, 0] }); the dot is its centre of mass');
  return stage.dispose;
};

export default mount;
