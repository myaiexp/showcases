// Slider position motor: blocks chase a target position, each with a different spring
import {
  box,
  ConstraintSpace,
  MotionType,
  MotorState,
  rigidBody,
  sliderConstraint,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 1, 13], target: [0, 0, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld([0, 0, 0]);

  const lanes = [
    { y: 3, color: 0xffe066, frequency: 1, damping: 1 },
    { y: 0, color: 0x7bd88f, frequency: 4, damping: 1 },
    { y: -3, color: 0xff6b6b, frequency: 4, damping: 0.15 },
  ].map((l) => {
    const rail = rigidBody.create(world, {
      shape: box.create({ halfExtents: [4.5, 0.1, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, l.y - 0.45, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, rail, { color: 0x8a8f9c });
    const block = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.6, 0.35, 0.35] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-3, l.y, 0],
    });
    stage.view(world, block, { color: l.color });
    const slider = sliderConstraint.create(world, {
      bodyIdA: rail.id,
      bodyIdB: block.id,
      pointA: [-3, l.y, 0],
      pointB: [-3, l.y, 0],
      sliderAxisA: [1, 0, 0],
      sliderAxisB: [1, 0, 0],
      normalAxisA: [0, 1, 0],
      normalAxisB: [0, 1, 0],
      space: ConstraintSpace.WORLD,
    });
    slider.motorSettings.springSettings.frequencyOrStiffness = l.frequency;
    slider.motorSettings.springSettings.damping = l.damping;
    sliderConstraint.setMotorState(slider, MotorState.POSITION);
    return { slider, l, mark: segment(stage, 0xf4f1ea, 0.03) };
  });

  // The target position is measured from the block's starting point.
  let target = 6;
  const retarget = (): void => {
    target = target === 6 ? 0 : 6;
    for (const { slider } of lanes) sliderConstraint.setTargetPosition(slider, target);
  };
  retarget();
  stage.every(2500, retarget);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const { l, mark } of lanes) mark.set([-3 + target, l.y - 0.7, 0], [-3 + target, l.y + 0.7, 0]);
  });
  stage.say('1 Hz damping 1  |  4 Hz damping 1  |  4 Hz damping 0.15   (white tick: target)');
  return stage.dispose;
};

export default mount;
