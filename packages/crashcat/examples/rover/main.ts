// Motorised rover: four hinge-motor wheels drive a chassis round a ring of logs
// and crates
import {
  box,
  capsule,
  cylinder,
  hingeConstraint,
  MotionType,
  MotorState,
  motorSettings,
  offsetCenterOfMass,
  rigidBody,
  updateWorld,
} from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

// The rover starts here heading +x and curves round a ring about 3.5 m across, near the origin.
const START_Z = 3.6;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [10, 8, 10],
    target: [0, 0.5, 0],
    spin: 0.04,
    hint: 'Wheel speed sets the four hinge motors (negative reverses); drag to orbit.',
  });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, {
    shape: box.create({ halfExtents: [12, 0.5, 12] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, ground, { color: 0xd9d4c7 });

  // Logs to climb and crates to shove, scattered round the ring the rover drives.
  const log = capsule.create({ halfHeightOfCylinder: 0.8, radius: 0.12 });
  const crate = box.create({ halfExtents: [0.3, 0.3, 0.3], density: 200 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 3 + (i % 3) * 0.6;
    if (i % 2) {
      const body = rigidBody.create(world, {
        shape: log,
        motionType: MotionType.STATIC,
        objectLayer: STATIC,
        position: [Math.cos(a) * r, 0.05, Math.sin(a) * r],
        // Lying down, across the ring.
        quaternion: quat.multiply(
          quat.create(),
          quat.setAxisAngle(quat.create(), [0, 1, 0], -a),
          quat.setAxisAngle(quat.create(), [1, 0, 0], Math.PI / 2),
        ),
      });
      stage.view(world, body, { color: 0x9c6b43 });
    } else {
      const body = rigidBody.create(world, {
        shape: crate,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [Math.cos(a) * r, 0.3, Math.sin(a) * r],
      });
      stage.view(world, body, { color: 0xffb347 });
    }
  }

  // The chassis' centre of mass sits low, below its box, so it rights itself instead of rolling.
  const chassis = rigidBody.create(world, {
    shape: offsetCenterOfMass.create({ shape: box.create({ halfExtents: [1, 0.2, 0.55] }), offset: [0, -0.35, 0] }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 0.9, START_Z],
    allowSleeping: false,
  });
  stage.view(world, chassis, { color: 0x4dd0e1 });

  // Each wheel is a cylinder turned onto the z axis and hinged to the chassis about that axis. The
  // front pair's axis is turned 0.28 rad about y, which steers the rover round a ring.
  const STEER = 0.28;
  const wheel = cylinder.create({ halfHeight: 0.14, radius: 0.42, density: 400 });
  const motors: hingeConstraint.HingeConstraint[] = [];
  for (const [x, z] of [[-0.7, -0.78], [0.7, -0.78], [-0.7, 0.78], [0.7, 0.78]] as const) {
    const at: Vec3 = [x, 0.45, START_Z + z];
    const yaw = quat.setAxisAngle(quat.create(), [0, 1, 0], x > 0 ? STEER : 0);
    const axis = vec3.transformQuat(vec3.create(), [0, 0, 1], yaw);
    const normal = vec3.transformQuat(vec3.create(), [1, 0, 0], yaw);
    const body = rigidBody.create(world, {
      shape: wheel,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: at,
      quaternion: quat.multiply(quat.create(), yaw, quat.setAxisAngle(quat.create(), [1, 0, 0], Math.PI / 2)),
      friction: 1.2,
      allowSleeping: false,
    });
    stage.view(world, body, { color: 0x3a3f4a });
    const motor = hingeConstraint.create(world, {
      bodyIdA: chassis.id,
      bodyIdB: body.id,
      pointA: at,
      pointB: at,
      hingeAxisA: axis,
      hingeAxisB: axis,
      normalAxisA: normal,
      normalAxisB: normal,
    });
    // A velocity motor turns the wheel at a target rate, up to 400 N·m of torque.
    motorSettings.setTorqueLimit(motor.motorSettings, 400);
    hingeConstraint.setMotorState(motor, MotorState.VELOCITY);
    motors.push(motor);
  }
  const drive = (speed: number): void => {
    for (const motor of motors) hingeConstraint.setTargetAngularVelocity(motor, -speed);
  };
  drive(7);
  stage.slider('Wheel speed', { min: -10, max: 14, step: 1, value: 7, format: (v) => `${v} rad/s`, onInput: drive });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    // Keep the camera on the rover.
    stage.orbit.target.set(chassis.position[0] * 0.5, 0.5, chassis.position[2] * 0.5);
  });
  stage.say('four hinge velocity motors; the front hinges are turned to steer');
  return stage.dispose;
};

export default mount;
