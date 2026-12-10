// A kinematic platform slides with moveKinematic and carries boxes by friction
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4.5, 13], target: [0, 1.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const platform = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2.2, 0.2, 1.8] }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [0, 1, 0],
    friction: 1,
  });
  stage.view(world, platform, { color: 0xffb347 });

  for (const [x, y, color] of [[-1, 1.7, 0x6c8cff], [0.2, 1.7, 0x7bd88f], [-0.4, 2.7, 0xff6b6b]] as const) {
    const crate = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x, y, 0],
      friction: 1,
    });
    stage.view(world, crate, { color });
  }

  // Each frame: ask for the next pose; moveKinematic sets the velocities that reach it in dt seconds,
  // so the boxes feel a moving surface instead of a platform that jumps.
  const target = vec3.create();
  stage.tick((dt, t) => {
    vec3.set(target, Math.sin(t * 1.1) * 4.5, 1, 0);
    rigidBody.moveKinematic(platform, target, quat.create(), dt);
    updateWorld(world, undefined, dt);
  });
  stage.say('moveKinematic(platform, targetPosition, targetQuaternion, dt)');
  return stage.dispose;
};

export default mount;
