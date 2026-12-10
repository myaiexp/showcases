// Six-DOF constraint: each of the six axes is free, locked or limited by min and max limits
import {
  box,
  ConstraintSpace,
  MotionType,
  rigidBody,
  sixDOFConstraint,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 15], target: [0, 4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // One constraint per rig: both bodies share the pivot, axes are the world axes.
  const rig = (x: number, color: number, setup: (c: ReturnType<typeof sixDOFConstraint.create>) => void, shape: Vec3) => {
    const pivot: Vec3 = [x, 5, 0];
    const anchor = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.3, 0.3, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: pivot,
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, anchor, { color: 0x8a8f9c });
    const body = rigidBody.create(world, {
      shape: box.create({ halfExtents: shape }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: x === 0 ? [x, 3.5, 0] : pivot,
    });
    stage.view(world, body, { color });
    const constraint = sixDOFConstraint.create(world, {
      bodyIdA: anchor.id,
      bodyIdB: body.id,
      position1: pivot,
      position2: pivot,
      axisX1: [1, 0, 0],
      axisY1: [0, 1, 0],
      axisX2: [1, 0, 0],
      axisY2: [0, 1, 0],
      space: ConstraintSpace.WORLD,
    });
    // Everything starts free; the setup below sets translation and rotation limits (min = max = 0 locks an axis).
    setup(constraint);
    return body;
  };

  const PI = Math.PI;
  // 1: a rail. Slide along x within +-2 m; every rotation locked (min = max = 0) and y, z locked.
  const rail = rig(-5, 0xffb347, (c) => {
    sixDOFConstraint.setTranslationLimits(c, [-2, 0, 0], [2, 0, 0]);
    sixDOFConstraint.setRotationLimits(c, [0, 0, 0], [0, 0, 0]);
  }, [0.8, 0.4, 0.4]);
  // 2: a pendulum. Translation locked; only rotation about z is free (-PI..PI).
  const pendulum = rig(0, 0x6c8cff, (c) => {
    sixDOFConstraint.setTranslationLimits(c, [0, 0, 0], [0, 0, 0]);
    sixDOFConstraint.setRotationLimits(c, [0, 0, -PI], [0, 0, PI]);
  }, [0.3, 1.5, 0.3]);
  // 3: a bolt. Moves 1.5 m down along y and spins freely about y.
  const bolt = rig(5, 0x7bd88f, (c) => {
    sixDOFConstraint.setTranslationLimits(c, [0, -1.5, 0], [0, 0, 0]);
    sixDOFConstraint.setRotationLimits(c, [0, -PI, 0], [0, PI, 0]);
  }, [0.6, 0.6, 0.6]);

  stage.every(1800, () => {
    rigidBody.setLinearVelocity(world, rail, [(Math.random() < 0.5 ? -1 : 1) * 4, 0, 0]);
    rigidBody.setAngularVelocity(world, pendulum, [0, 0, (Math.random() < 0.5 ? -1 : 1) * 4]);
    rigidBody.setAngularVelocity(world, bolt, [0, 6, 0]);
    rigidBody.setLinearVelocity(world, bolt, [0, Math.random() < 0.5 ? 3 : -3, 0]);
  });
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('rail: x limited   |   pendulum: z rotation free   |   bolt: y limited, y rotation free');
  return stage.dispose;
};

export default mount;
