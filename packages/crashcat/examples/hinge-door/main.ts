// Hinge constraint: a door with angle limits, friction and a position motor
// that closes it
import {
  box,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  MotorState,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [4, 6, 12], target: [1.5, 1.6, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 8] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  // The frame: a post at the hinge and one at the far side.
  const post = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.2, 1.7, 0.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-0.2, 1.7, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, post, { color: 0x8a8f9c });
  const lintel = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.7, 0.2, 0.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [1.5, 3.5, 0],
  });
  stage.view(world, lintel, { color: 0x8a8f9c });
  const door = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.5, 1.6, 0.1] }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [1.5, 1.7, 0],
    friction: 0.1,
  });
  stage.view(world, door, { color: 0xffb347 });

  // Hinge axis: vertical, through the door's left edge. normalAxis is the reference for angle 0.
  const hinge = hingeConstraint.create(world, {
    bodyIdA: post.id,
    bodyIdB: door.id,
    pointA: [0, 1.7, 0],
    pointB: [0, 1.7, 0],
    hingeAxisA: [0, 1, 0],
    hingeAxisB: [0, 1, 0],
    normalAxisA: [1, 0, 0],
    normalAxisB: [1, 0, 0],
    space: ConstraintSpace.WORLD,
    limitsMin: -1.5,
    limitsMax: 1.5,
    maxFrictionTorque: 60,
  });
  // A soft position motor towards angle 0 closes the door after it is pushed.
  hinge.motorSettings.springSettings.frequencyOrStiffness = 0.7;
  hinge.motorSettings.springSettings.damping = 1;
  hingeConstraint.setMotorState(hinge, MotorState.POSITION);
  hingeConstraint.setTargetAngle(hinge, 0);

  const ball = sphere.create({ radius: 0.4 });
  let side = 1;
  const shoot = (): void => {
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [1.8, 1.4, 7 * side],
      restitution: 0.3,
    });
    rigidBody.setLinearVelocity(world, body, [0, 3, -11 * side]);
    stage.view(world, body, { color: 0x6c8cff });
    stage.after(5000, () => rigidBody.remove(world, body));
    side = -side;
  };
  stage.every(3800, shoot);
  stage.after(600, shoot);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    stage.say(`door angle ${((hingeConstraint.getCurrentAngle(hinge) * 180) / Math.PI).toFixed(0)} degrees`);
  });
  return stage.dispose;
};

export default mount;
