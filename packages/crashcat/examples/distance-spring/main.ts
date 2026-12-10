// Distance constraint with spring settings: soft limits turn the constraint into a spring
import {
  box,
  ConstraintSpace,
  distanceConstraint,
  MotionType,
  rigidBody,
  SpringMode,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 11], target: [0, 4.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const bob = sphere.create({ radius: 0.55 });
  const springs = [
    { x: -4, color: 0xff6b6b, frequency: 1, damping: 0 },
    { x: 0, color: 0xffe066, frequency: 2, damping: 0.25 },
    { x: 4, color: 0x7bd88f, frequency: 2, damping: 1 },
  ].map((s) => {
    const top: Vec3 = [s.x, 8, 0];
    const anchor = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.4, 0.2, 0.4] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: top,
    });
    stage.view(world, anchor, { color: 0x8a8f9c });
    const body = rigidBody.create(world, {
      shape: bob,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [s.x, 2.5, 0],
      gravityFactor: 0.5,
      linearDamping: 0,
    });
    stage.view(world, body, { color: s.color });
    // Rest length 3 m (min = max); the bob starts 5.5 m down, so the spring pulls it back up.
    distanceConstraint.create(world, {
      bodyIdA: anchor.id,
      bodyIdB: body.id,
      pointA: top,
      pointB: [s.x, 2.5, 0],
      minDistance: 3,
      maxDistance: 3,
      springSettings: { mode: SpringMode.FREQUENCY_AND_DAMPING, frequencyOrStiffness: s.frequency, damping: s.damping },
      space: ConstraintSpace.WORLD,
    });
    return { top, body, line: segment(stage, 0xf4f1ea, 0.03) };
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const s of springs) s.line.set(s.top, [...s.body.position]);
  });
  stage.say('1 Hz, damping 0   |   2 Hz, damping 0.25   |   2 Hz, damping 1');
  return stage.dispose;
};

export default mount;
