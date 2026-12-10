// Swing-twist constraint: swing limited by a cone, twist limited to a range
import {
  box,
  capsule,
  compound,
  ConstraintSpace,
  MotionType,
  rigidBody,
  sphere,
  SwingType,
  swingTwistConstraint,
  updateWorld,
} from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 9], target: [0, 3.5, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const shoulder = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.35 }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, shoulder, { color: 0x8a8f9c });

  // The limb: a capsule with a flat paddle at the end so twisting is visible.
  const limb = rigidBody.create(world, {
    shape: compound.create({
      children: [
        { position: [0, 0, 0], quaternion: quat.create(), shape: capsule.create({ halfHeightOfCylinder: 1, radius: 0.25 }) },
        { position: [0, -1.5, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [0.7, 0.2, 0.06] }) },
      ],
    }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 4.2, 0],
    angularDamping: 0.4,
  });
  stage.view(world, limb, { color: 0xb48cff });

  // Twist axis down, plane axis along x. Swing: 30 degrees one way, 55 the other; twist: -40 to +40 degrees.
  swingTwistConstraint.create(world, {
    bodyIdA: shoulder.id,
    bodyIdB: limb.id,
    position1: [0, 6, 0],
    position2: [0, 6, 0],
    twistAxis1: [0, -1, 0],
    twistAxis2: [0, -1, 0],
    planeAxis1: [1, 0, 0],
    planeAxis2: [1, 0, 0],
    space: ConstraintSpace.WORLD,
    swingType: SwingType.CONE,
    normalHalfConeAngle: 0.5,
    planeHalfConeAngle: 0.95,
    twistMinAngle: -0.7,
    twistMaxAngle: 0.7,
  });

  stage.every(900, () => {
    rigidBody.setAngularVelocity(world, limb, [(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 12]);
  });
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('swing cone 0.5 x 0.95 rad, twist +-0.7 rad');
  return stage.dispose;
};

export default mount;
