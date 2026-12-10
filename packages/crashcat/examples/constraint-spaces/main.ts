// ConstraintSpace: the same hinge described in world coordinates
// and in body-local coordinates
import {
  box,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 11], target: [0, 3.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const makeFlap = (x: number, color: number) => {
    const bar = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.6, 0.2, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, bar, { color: 0x8a8f9c });
    const flap = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.3, 1.5, 0.2] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x, 4.5, 0],
      linearDamping: 0,
      angularDamping: 0.05,
    });
    stage.view(world, flap, { color });
    return { bar, flap };
  };

  // World space: every point and axis is an absolute coordinate.
  const left = makeFlap(-3, 0xff6b6b);
  hingeConstraint.create(world, {
    bodyIdA: left.bar.id,
    bodyIdB: left.flap.id,
    pointA: [-3, 6, 0],
    pointB: [-3, 6, 0],
    hingeAxisA: [0, 0, 1],
    hingeAxisB: [0, 0, 1],
    normalAxisA: [1, 0, 0],
    normalAxisB: [1, 0, 0],
    space: ConstraintSpace.WORLD,
  });
  // Local space: points are offsets from each body's centre, axes are in each body's own frame.
  const right = makeFlap(3, 0x7bd88f);
  hingeConstraint.create(world, {
    bodyIdA: right.bar.id,
    bodyIdB: right.flap.id,
    pointA: [0, 0, 0], // the bar's centre
    pointB: [0, 1.5, 0], // the top end of the flap
    hingeAxisA: [0, 0, 1],
    hingeAxisB: [0, 0, 1],
    normalAxisA: [1, 0, 0],
    normalAxisB: [1, 0, 0],
    space: ConstraintSpace.LOCAL,
  });

  stage.every(2800, () => {
    for (const f of [left.flap, right.flap]) rigidBody.setAngularVelocity(world, f, [0, 0, 5]);
  });
  stage.after(300, () => {
    for (const f of [left.flap, right.flap]) rigidBody.setAngularVelocity(world, f, [0, 0, 5]);
  });
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('WORLD: points as world coordinates   |   LOCAL: offsets from each body');
  return stage.dispose;
};

export default mount;
