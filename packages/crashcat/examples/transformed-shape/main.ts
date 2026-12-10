// Shapes placed off the body origin with transformed.create
// white dots mark the origins
import * as THREE from 'three';
import { box, capsule, MotionType, rigidBody, sphere, transformed, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 11], target: [0, 1.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.5,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Each inner shape keeps its own local frame; transformed adds a position and a rotation to it.
  const about = (axis: [number, number, number], angle: number) => quat.setAxisAngle(quat.create(), axis, angle);
  const items = [
    { x: -4.5, color: 0xff6b6b, shape: transformed.create({ shape: capsule.create({ halfHeightOfCylinder: 0.9, radius: 0.35 }), position: [0, 0, 0], quaternion: about([0, 0, 1], Math.PI / 2) }) },
    { x: 0, color: 0xffb347, shape: transformed.create({ shape: box.create({ halfExtents: [0.8, 0.8, 0.8] }), position: [0, 0, 0], quaternion: about([0, 0, 1], Math.PI / 4) }) },
    { x: 4.5, color: 0x6c8cff, shape: transformed.create({ shape: sphere.create({ radius: 0.7 }), position: [1.3, 0, 0], quaternion: quat.create() }) },
  ];
  const ids = items.map((it) => {
    const body = rigidBody.create(world, {
      shape: it.shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [it.x, 4, 0],
      friction: 0.5,
      restitution: 0.3,
    });
    stage.view(world, body, { color: it.color });
    return body.id;
  });
  const dots = ids.map(() => {
    const d = stage.add(new THREE.Mesh(new THREE.SphereGeometry(0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })));
    d.renderOrder = 10;
    return d;
  });

  stage.every(4200, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [items[i]!.x, 4, 0], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    ids.forEach((id, i) => dots[i]!.position.set(...rigidBody.get(world, id)!.position));
  });
  stage.say(stage.preview ? 'transformed.create({ shape, position, quaternion })' : 'a capsule on its side   |   a box turned 45°   |   a sphere 1.3 m from the body origin');
  return stage.dispose;
};

export default mount;
