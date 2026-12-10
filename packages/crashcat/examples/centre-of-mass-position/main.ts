// A lopsided compound tumbles with markers on position and centre of mass
import * as THREE from 'three';
import { box, compound, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3.5, 3.5, 6], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.6,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // A thin bar with a heavy cube at one end: the centre of mass sits near the cube,
  // while the shape's origin stays where the compound was built, at the bar's middle.
  const lopsided = compound.create({
    children: [
      { position: [0, 0, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [1.5, 0.2, 0.2] }) },
      { position: [1.5, 0, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }) },
    ],
  });
  const body = rigidBody.create(world, {
    shape: lopsided,
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 4, 0],
    restitution: 0.3,
  });
  stage.view(world, body, { color: 0xffb347, opacity: 0.8 });
  const id = body.id;

  const marker = (color: number): THREE.Mesh => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 12),
      new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true }),
    );
    m.renderOrder = 10;
    return stage.add(m);
  };
  const originMarker = marker(0xffffff);
  const comMarker = marker(0xff3b3b);

  const drop = (): void => {
    const b = rigidBody.get(world, id)!;
    rigidBody.setTransform(world, b, [(Math.random() - 0.5) * 2, 4, (Math.random() - 0.5) * 2], randomQuat(quat.create()), true);
    rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, b, [Math.random() * 4 - 2, Math.random() * 4 - 2, Math.random() * 4 - 2]);
  };
  drop();
  stage.every(4500, drop);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const b = rigidBody.get(world, id)!;
    originMarker.position.set(...b.position);
    comMarker.position.set(...b.centerOfMassPosition);
    const gap = Math.hypot(
      b.position[0] - b.centerOfMassPosition[0],
      b.position[1] - b.centerOfMassPosition[1],
      b.position[2] - b.centerOfMassPosition[2],
    );
    stage.say(stage.preview ? `white: position  red: centre of mass` : `white: position   red: centerOfMassPosition   ${gap.toFixed(2)} m apart`);
  });
  return stage.dispose;
};

export default mount;
