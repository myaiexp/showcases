// Six-DOF motors: a position motor on one axis and a velocity motor on another
import {
  box,
  ConstraintSpace,
  cylinder,
  MotionType,
  MotorState,
  rigidBody,
  SixDOFAxis,
  sixDOFConstraint,
  SpringMode,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 11], target: [0, 1.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const track = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.3, 0.9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 0.3, 0],
  });
  stage.view(world, track, { color: 0xb9bec9 });
  const turntable = rigidBody.create(world, {
    shape: cylinder.create({ halfHeight: 0.2, radius: 1.2 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [-3, 1, 0],
    friction: 0.8,
  });
  stage.view(world, turntable, { color: 0xffb347 });
  // A few crates riding on it.
  for (let i = 0; i < 3; i++) {
    const crate = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.25, 0.25, 0.25] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-3 + (i - 1) * 0.6, 1.45, 0.1 * i],
      friction: 0.8,
    });
    stage.view(world, crate);
  }

  const pivot: [number, number, number] = [-3, 1, 0];
  const constraint = sixDOFConstraint.create(world, {
    bodyIdA: track.id,
    bodyIdB: turntable.id,
    position1: pivot,
    position2: pivot,
    axisX1: [1, 0, 0],
    axisY1: [0, 1, 0],
    axisX2: [1, 0, 0],
    axisY2: [0, 1, 0],
    space: ConstraintSpace.WORLD,
    // The position motor on x is a spring (one entry per axis; the others are unused here).
    motorSpringSettings: Array.from({ length: 6 }, () => ({ mode: SpringMode.FREQUENCY_AND_DAMPING, frequencyOrStiffness: 1.5, damping: 1 })),
  });
  // Slide along x within 6 m, spin about y, everything else locked (min = max = 0).
  sixDOFConstraint.setTranslationLimits(constraint, [0, 0, 0], [6, 0, 0]);
  sixDOFConstraint.setRotationLimits(constraint, [0, -Math.PI, 0], [0, Math.PI, 0]);

  sixDOFConstraint.setMotorState(constraint, SixDOFAxis.TRANSLATION_X, MotorState.POSITION);
  sixDOFConstraint.setMotorState(constraint, SixDOFAxis.ROTATION_Y, MotorState.VELOCITY);
  sixDOFConstraint.setTargetAngularVelocityCS(constraint, [0, 2.5, 0]);
  let far = true;
  const move = (): void => {
    // Position targets are measured from the constraint's starting pose.
    sixDOFConstraint.setTargetPositionCS(constraint, [far ? 6 : 0, 0, 0]);
    far = !far;
  };
  move();
  stage.every(4000, move);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('x: position motor   |   y rotation: velocity motor');
  return stage.dispose;
};

export default mount;
