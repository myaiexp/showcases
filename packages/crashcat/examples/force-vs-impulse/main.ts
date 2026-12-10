// A block pushed by addForce every step races one given a single addImpulse
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6.5, 8.5], target: [0, 0.3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // A slick floor: friction 0 on both sides (the combine mode is the geometric mean).
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7.5, 0.5, 3.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const RUN = 3.5; // seconds per race
  const ACCEL = 2; // m/s² for the force block
  const shape = box.create({ halfExtents: [0.5, 0.5, 0.5], density: 100 }); // mass 100 kg
  const make = (z: number, color: number): number => {
    const body = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-6, 0.5, z],
      friction: 0,
      linearDamping: 0,
    });
    stage.view(world, body, { color });
    return body.id;
  };
  const forced = make(-1.5, 0xff6b6b);
  const impulsed = make(1.5, 0x4dd0e1);
  const mass = 100;

  let clock = 0;
  const reset = (): void => {
    clock = 0;
    for (const [id, z] of [[forced, -1.5], [impulsed, 1.5]] as const) {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-6, 0.5, z], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    }
    // One impulse (kg m/s) changes velocity at once: the average speed of the force block is ACCEL * RUN / 2.
    rigidBody.addImpulse(world, rigidBody.get(world, impulsed)!, [mass * ACCEL * RUN * 0.5, 0, 0]);
  };
  reset();

  stage.tick((dt) => {
    clock += dt;
    if (clock > RUN + 1) reset();
    // Forces are cleared after every step, so a continuous push is re-applied before each one.
    if (clock < RUN) rigidBody.addForce(world, rigidBody.get(world, forced)!, [mass * ACCEL, 0, 0], true);
    updateWorld(world, undefined, dt);
    const a = rigidBody.get(world, forced)!;
    const b = rigidBody.get(world, impulsed)!;
    stage.say(`force ${a.motionProperties.linearVelocity[0].toFixed(1)} m/s (red)   impulse ${b.motionProperties.linearVelocity[0].toFixed(1)} m/s (blue)`);
  });
  return stage.dispose;
};

export default mount;
