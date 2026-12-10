// Motor torque limits: how much torque a hinge motor may apply decides whether it can lift a load
import {
  box,
  compound,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  MotorState,
  motorSettings,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 2, 15], target: [0, 4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  // An arm with a ball (about 520 kg) at its end, 2.4 m from the hinge: holding it level takes about 12 kN*m.
  const arm = compound.create({
    children: [
      { position: [1.2, 0, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [1.2, 0.1, 0.1] }) },
      { position: [2.4, 0, 0], quaternion: quat.create(), shape: sphere.create({ radius: 0.5 }) },
    ],
  });
  const rigs = [
    { x: -6, limit: 3000, color: 0xff6b6b },
    { x: 0, limit: 16000, color: 0xffe066 },
    { x: 6, limit: 120000, color: 0x7bd88f },
  ].map((r) => {
    const mount = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.3, 0.3, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [r.x - 1, 4.5, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, mount, { color: 0x8a8f9c });
    const body = rigidBody.create(world, {
      shape: arm,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [r.x - 1, 4.5, 0],
    });
    stage.view(world, body, { color: r.color });
    const hinge = hingeConstraint.create(world, {
      bodyIdA: mount.id,
      bodyIdB: body.id,
      pointA: [r.x - 1, 4.5, 0],
      pointB: [r.x - 1, 4.5, 0],
      hingeAxisA: [0, 0, 1],
      hingeAxisB: [0, 0, 1],
      normalAxisA: [1, 0, 0],
      normalAxisB: [1, 0, 0],
      space: ConstraintSpace.WORLD,
    });
    motorSettings.setTorqueLimit(hinge.motorSettings, r.limit);
    hingeConstraint.setMotorState(hinge, MotorState.VELOCITY);
    hingeConstraint.setTargetAngularVelocity(hinge, 1.2);
    return { body, hinge };
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    stage.say(`${rigs.map((r) => `${Math.abs(r.body.motionProperties.angularVelocity[2]).toFixed(1)} rad/s`).join('   |   ')}   (limits 3 / 16 / 120 kN*m)`);
  });
  return stage.dispose;
};

export default mount;
