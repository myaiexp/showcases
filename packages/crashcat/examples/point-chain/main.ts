// Point constraint (ball and socket): a swinging chain of capsule links
import {
  box,
  capsule,
  ConstraintSpace,
  MotionType,
  pointConstraint,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [1.5, 3.5, 15], target: [1.5, 3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [12, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const post = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.3, 0.3, 0.3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-3, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, post, { color: 0x8a8f9c });

  // Capsules lie along x (rotated 90 degrees about z), 1 m between link ends.
  const link = capsule.create({ halfHeightOfCylinder: 0.3, radius: 0.2 });
  const lying = quat.setAxisAngle(quat.create(), [0, 0, 1], Math.PI / 2);
  const count = 9;
  let previous = post;
  for (let i = 0; i < count; i++) {
    const startX = -3 + i;
    const body = rigidBody.create(world, {
      shape: link,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [startX + 0.5, 6, 0],
      quaternion: lying,
    });
    stage.view(world, body, { color: i % 2 === 0 ? 0x6c8cff : 0x4dd0e1 });
    // The pivot is the shared end point, given once in world space for both bodies.
    pointConstraint.create(world, {
      bodyIdA: previous.id,
      bodyIdB: body.id,
      pointA: [startX, 6, 0],
      pointB: [startX, 6, 0],
      space: ConstraintSpace.WORLD,
    });
    previous = body;
  }

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`${count} links, ${count} point constraints`);
  return stage.dispose;
};

export default mount;
