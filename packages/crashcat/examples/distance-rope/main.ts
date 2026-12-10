// Distance constraint: a rope (min and max distance) next to a rod
// (distance fixed at the start)
import {
  box,
  ConstraintSpace,
  distanceConstraint,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 12], target: [0, 3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const ball = sphere.create({ radius: 0.5 });
  const rigs = [
    // The rope: any distance between 1 and 3.5 m. -1 (the default) would mean "keep the initial distance".
    { x: -3.5, color: 0xffb347, min: 1, max: 3.5 },
    { x: 3.5, color: 0x6c8cff, min: -1, max: -1 },
  ].map((rig) => {
    const anchorPoint: Vec3 = [rig.x, 7, 0];
    const anchor = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.3, 0.3, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: anchorPoint,
    });
    stage.view(world, anchor, { color: 0x8a8f9c });
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [rig.x + 2, 5.2, 0],
      restitution: 0.4,
    });
    stage.view(world, body, { color: rig.color });
    const constraint = distanceConstraint.create(world, {
      bodyIdA: anchor.id,
      bodyIdB: body.id,
      pointA: anchorPoint,
      pointB: [rig.x + 2, 5.2, 0],
      minDistance: rig.min,
      maxDistance: rig.max,
      space: ConstraintSpace.WORLD,
    });
    return { anchorPoint, body, constraint, line: segment(stage, 0xf4f1ea, 0.03), home: [rig.x + 2, 5.2, 0] as Vec3 };
  });

  const launch = (): void => {
    for (const rig of rigs) {
      rigidBody.setTransform(world, rig.body, rig.home, [0, 0, 0, 1], true);
      rigidBody.setLinearVelocity(world, rig.body, [rig.anchorPoint[0]! < 0 ? 6 : -6, 5, 0]);
      rigidBody.setAngularVelocity(world, rig.body, [0, 0, 0]);
    }
  };
  launch();
  stage.every(5000, launch);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    for (const rig of rigs) {
      rig.line.set(rig.anchorPoint, [...rig.body.position]);
      const d = Math.hypot(...rig.body.position.map((p, i) => p - rig.anchorPoint[i]!) as [number, number, number]);
      rig.line.color(d > rig.constraint.maxDistance - 0.05 ? 0xff6b6b : 0xf4f1ea);
    }
  });
  stage.say('left: rope, 1 m to 3.5 m. right: rod, initial distance. red = at the limit');
  return stage.dispose;
};

export default mount;
