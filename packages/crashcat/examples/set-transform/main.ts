// setPosition moves a cube, setQuaternion turns one, setTransform teleports a ball
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, randomQuat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 10.5], target: [0, 1.8, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8.5, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Kinematic cubes are placed by script; the last argument says whether to wake the body.
  const mover = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.6, 0.6, 0.6] }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [-6, 2, 0],
  });
  const turner = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.4, 1, 0.4] }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [0, 2, 0],
  });
  const ball = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.7 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [6, 5, 0],
    restitution: 0.5,
  });
  stage.view(world, mover, { color: 0xff6b6b });
  stage.view(world, turner, { color: 0x7bd88f });
  stage.view(world, ball, { color: 0x6c8cff });

  // The ball is teleported with setTransform every 2.4 s. Its velocity is not reset by this call.
  stage.every(2400, () => {
    const b = rigidBody.get(world, ball.id)!;
    rigidBody.setTransform(world, b, [5 + Math.random() * 2, 5, (Math.random() - 0.5) * 3], randomQuat(quat.create()), true);
    rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
  });

  const position = vec3.create();
  const rotation = quat.create();
  stage.tick((dt, t) => {
    vec3.set(position, -6 + Math.sin(t * 1.3) * 2.5, 2 + Math.cos(t * 1.3), 0);
    rigidBody.setPosition(world, mover, position, true);
    quat.setAxisAngle(rotation, [0.6, 0.3, 0.74], t * 1.5);
    rigidBody.setQuaternion(world, turner, rotation, true);
    updateWorld(world, undefined, dt);
  });
  stage.say('setPosition   |   setQuaternion   |   setTransform');
  return stage.dispose;
};

export default mount;
