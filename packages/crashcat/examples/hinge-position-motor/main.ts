// Hinge position motor: arms chase a target angle with different spring frequency and damping
import {
  box,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  MotorState,
  rigidBody,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 0.5, 19], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld([0, 0, 0]);

  const arms = [
    { y: 3.5, color: 0xffe066, frequency: 1, damping: 1, label: '1 Hz, damping 1' },
    { y: 0, color: 0x7bd88f, frequency: 4, damping: 1, label: '4 Hz, damping 1' },
    { y: -3.5, color: 0xff6b6b, frequency: 4, damping: 0.1, label: '4 Hz, damping 0.1' },
  ].map((a) => {
    const base = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.4, 0.4, 0.4] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [-3.5, a.y, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, base, { color: 0x8a8f9c });
    // The arm is a bar along +x from the hinge at its left end.
    const arm = rigidBody.create(world, {
      shape: box.create({ halfExtents: [2.2, 0.2, 0.2] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-3.5 + 2.2, a.y, 0],
    });
    stage.view(world, arm, { color: a.color });
    const hinge = hingeConstraint.create(world, {
      bodyIdA: base.id,
      bodyIdB: arm.id,
      pointA: [-3.5, a.y, 0],
      pointB: [-3.5, a.y, 0],
      hingeAxisA: [0, 0, 1],
      hingeAxisB: [0, 0, 1],
      normalAxisA: [1, 0, 0],
      normalAxisB: [1, 0, 0],
      space: ConstraintSpace.WORLD,
    });
    hinge.motorSettings.springSettings.frequencyOrStiffness = a.frequency;
    hinge.motorSettings.springSettings.damping = a.damping;
    hingeConstraint.setMotorState(hinge, MotorState.POSITION);
    return { hinge, a, target: segment(stage, 0xf4f1ea, 0.025) };
  });

  // Every 2.5 s the target swings between +50 and -50 degrees.
  let target = 0.9;
  const retarget = (): void => {
    target = -target;
    for (const { hinge } of arms) hingeConstraint.setTargetAngle(hinge, target);
  };
  retarget();
  stage.every(2500, retarget);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const { a, target: line } of arms) {
      line.set([-3.5, a.y, 0], [-3.5 + Math.cos(target) * 4.6, a.y + Math.sin(target) * 4.6, 0]);
    }
  });
  stage.say('1 Hz damping 1  |  4 Hz damping 1  |  4 Hz damping 0.1   (white line: target)');
  return stage.dispose;
};

export default mount;
