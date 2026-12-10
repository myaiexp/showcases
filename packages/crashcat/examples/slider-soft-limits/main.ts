// Slider limits: a hard stop next to a soft limit spring
import {
  box,
  ConstraintSpace,
  MotionType,
  rigidBody,
  sliderConstraint,
  SpringMode,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 11], target: [0, 3.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const rigs = [
    { x: -3, color: 0xff6b6b, soft: false },
    { x: 3, color: 0x7bd88f, soft: true },
  ].map((r) => {
    const frame = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.15, 3, 0.15] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [r.x, 4, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, frame, { color: 0x8a8f9c });
    const weight = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.7, 0.5, 0.7] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [r.x, 6.5, 0],
    });
    stage.view(world, weight, { color: r.color });
    // Falls up to 4.5 m (the limit is relative to where it starts), then hits the limit.
    const slider = sliderConstraint.create(world, {
      bodyIdA: frame.id,
      bodyIdB: weight.id,
      pointA: [r.x, 6.5, 0],
      pointB: [r.x, 6.5, 0],
      sliderAxisA: [0, 1, 0],
      sliderAxisB: [0, 1, 0],
      normalAxisA: [1, 0, 0],
      normalAxisB: [1, 0, 0],
      space: ConstraintSpace.WORLD,
      limitsMin: -4.5,
      limitsMax: 0,
      limitsSpringSettings: r.soft ? { mode: SpringMode.FREQUENCY_AND_DAMPING, frequencyOrStiffness: 1.5, damping: 0.2 } : undefined,
    });
    const stopLine = segment(stage, 0xf4f1ea, 0.03);
    stopLine.set([r.x - 1, 1.5, 0], [r.x + 1, 1.5, 0]);
    return { weight, slider, home: [r.x, 6.5, 0] as [number, number, number] };
  });

  const release = (): void => {
    for (const r of rigs) {
      rigidBody.setTransform(world, r.weight, r.home, [0, 0, 0, 1], true);
      rigidBody.setLinearVelocity(world, r.weight, [0, 0, 0]);
    }
  };
  stage.every(5000, release);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const p = rigs.map((r) => sliderConstraint.getCurrentPosition(r.slider, world.bodies).toFixed(2));
    stage.say(`hard stop at ${p[0]} m   |   soft limit at ${p[1]} m   (limit -4.50)`);
  });
  return stage.dispose;
};

export default mount;
