// Creating, disabling and removing a constraint
// a point-constraint pendulum goes through all three
import {
  box,
  ConstraintSpace,
  MotionType,
  pointConstraint,
  type PointConstraint,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [1.5, 4.5, 11], target: [1.5, 3.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const anchor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.4, 0.4, 0.4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 6, 0],
  });
  stage.view(world, anchor, { color: 0x8a8f9c });
  const ball = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.6 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [3, 6, 0],
    restitution: 0.5,
  });
  stage.view(world, ball, { color: 0xffb347 });

  // The ball hangs 3 m from the pivot (0, 6, 0): the pivot is given in world space for both bodies.
  let constraint: PointConstraint | null = null;
  const connect = (): void => {
    rigidBody.setTransform(world, ball, [3, 6, 0], [0, 0, 0, 1], true);
    rigidBody.setLinearVelocity(world, ball, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, ball, [0, 0, 0]);
    constraint = pointConstraint.create(world, {
      bodyIdA: anchor.id,
      bodyIdB: ball.id,
      pointA: [0, 6, 0],
      pointB: [0, 6, 0],
      space: ConstraintSpace.WORLD,
    });
    stage.say('created: the ball swings on the pivot');
  };
  connect();

  // 0 swinging -> 1 disabled -> 2 removed -> back to 0
  let phase = 0;
  stage.every(2600, () => {
    phase = (phase + 1) % 3;
    if (phase === 1 && constraint) {
      constraint.enabled = false;
      stage.say('enabled = false: the constraint is skipped, the ball flies off');
    } else if (phase === 2 && constraint) {
      pointConstraint.remove(world, constraint);
      constraint = null;
      stage.say('removed: the constraint is gone');
    } else if (phase === 0) {
      connect();
    }
  });

  const rod = segment(stage, 0xf4f1ea, 0.04);
  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    rod.mesh.visible = constraint !== null && constraint.enabled;
    if (rod.mesh.visible) rod.set([0, 6, 0], [...ball.position]);
  });
  return stage.dispose;
};

export default mount;
