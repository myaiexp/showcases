// Hinge velocity motor: a motorised paddle wheel with a torque limit
import {
  box,
  compound,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  MotorState,
  motorSettings,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 12], target: [0, 3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const axle = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.2, 0.2, 1.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3.2, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
  });
  stage.view(world, axle, { color: 0x8a8f9c });

  // Four paddles: two crossed boards in a compound shape.
  const board = box.create({ halfExtents: [1.8, 0.12, 0.7] });
  const wheel = rigidBody.create(world, {
    shape: compound.create({
      children: [
        { position: [0, 0, 0], quaternion: quat.create(), shape: board },
        { position: [0, 0, 0], quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], Math.PI / 2), shape: board },
      ],
    }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 3.2, 0],
  });
  stage.view(world, wheel, { color: 0x6c8cff });

  const hinge = hingeConstraint.create(world, {
    bodyIdA: axle.id,
    bodyIdB: wheel.id,
    pointA: [0, 3.2, 0],
    pointB: [0, 3.2, 0],
    hingeAxisA: [0, 0, 1],
    hingeAxisB: [0, 0, 1],
    normalAxisA: [1, 0, 0],
    normalAxisB: [1, 0, 0],
    space: ConstraintSpace.WORLD,
  });
  let speed = 2.5;
  let torque = 20000;
  const apply = (): void => {
    motorSettings.setTorqueLimit(hinge.motorSettings, torque); // N*m
    hingeConstraint.setMotorState(hinge, MotorState.VELOCITY);
    hingeConstraint.setTargetAngularVelocity(hinge, speed); // rad/s
  };
  apply();
  stage.slider('target speed (rad/s)', { min: -5, max: 5, step: 0.1, value: speed, onInput: (v) => { speed = v; apply(); } });
  stage.slider('torque limit (N*m)', { min: 100, max: 40000, step: 100, value: torque, onInput: (v) => { torque = v; apply(); } });

  const crate = box.create({ halfExtents: [0.3, 0.3, 0.3] });
  stage.every(stage.preview ? 700 : 500, () => {
    const body = rigidBody.create(world, {
      shape: crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-1 + Math.random() * 0.6, 7.5, (Math.random() - 0.5) * 0.8],
      friction: 0.6,
    });
    stage.view(world, body);
    stage.after(7000, () => rigidBody.remove(world, body));
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    stage.say(`wheel turns at ${wheel.motionProperties.angularVelocity[2].toFixed(1)} rad/s (target ${speed.toFixed(1)})`);
  });
  return stage.dispose;
};

export default mount;
