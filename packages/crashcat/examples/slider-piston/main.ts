// Slider constraint: a motor-driven piston with end limits that pushes crates along
import {
  box,
  ConstraintSpace,
  MotionType,
  MotorState,
  motorSettings,
  rigidBody,
  sliderConstraint,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 5, 11], target: [1.5, 1, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // A table with a low back wall for the piston housing.
  const table = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.4, 1.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [2, 0.4, 0],
  });
  stage.view(world, table, { color: 0xb9bec9 });
  const housing = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.8, 0.7, 0.9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-3.2, 1.5, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, housing, { color: 0x8a8f9c });
  const piston = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.9, 0.5, 0.8] }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [-1.9, 1.5, 0],
    friction: 0.1,
  });
  stage.view(world, piston, { color: 0xff6b6b });

  // Slides along +x for up to 3.5 m from where it starts (limits are relative to the starting position).
  const slider = sliderConstraint.create(world, {
    bodyIdA: housing.id,
    bodyIdB: piston.id,
    pointA: [-1.9, 1.5, 0],
    pointB: [-1.9, 1.5, 0],
    sliderAxisA: [1, 0, 0],
    sliderAxisB: [1, 0, 0],
    normalAxisA: [0, 1, 0],
    normalAxisB: [0, 1, 0],
    space: ConstraintSpace.WORLD,
    limitsMin: 0,
    limitsMax: 3.5,
  });
  motorSettings.setForceLimit(slider.motorSettings, 200000);
  sliderConstraint.setMotorState(slider, MotorState.VELOCITY);
  let direction = 1;
  sliderConstraint.setTargetVelocity(slider, 2);

  const crate = box.create({ halfExtents: [0.4, 0.4, 0.4] });
  stage.every(2600, () => {
    const body = rigidBody.create(world, {
      shape: crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-0.3, 2, (Math.random() - 0.5) * 0.4],
      friction: 0.4,
    });
    stage.view(world, body);
    stage.after(9000, () => rigidBody.remove(world, body));
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const position = sliderConstraint.getCurrentPosition(slider, world.bodies);
    // Flip the motor at either end.
    if (position > 3.4 && direction > 0) direction = -1;
    else if (position < 0.1 && direction < 0) direction = 1;
    sliderConstraint.setTargetVelocity(slider, 2 * direction);
    stage.say(`piston at ${position.toFixed(2)} m, motor ${direction > 0 ? 'pushing' : 'retracting'}`);
  });
  return stage.dispose;
};

export default mount;
