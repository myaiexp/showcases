// Balls dropped from 1, 3, 6 and 10 m: depth and closing speed read in onContactAdded
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 17], target: [0, 4.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const heights = [1, 3, 6, 10];
  const colors = [0x7bd88f, 0xffe066, 0xffb347, 0xff6b6b];
  const x = (i: number): number => -5.4 + i * 3.6;
  const first = new Map<number, { depth: number; speed: number; points: number }>();
  const ids = heights.map((h, i) => {
    const b = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.5 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x(i), h + 0.5, 0],
      restitution: 0.1,
      linearDamping: 0,
    });
    stage.view(world, b, { color: colors[i] });
    return b.id;
  });

  // The solver has not run yet when a contact is added, so the velocity here is the closing speed.
  const listener: Listener = {
    onContactAdded: (a, b, manifold) => {
      const ball = a.motionType === MotionType.DYNAMIC ? a : b;
      if (first.has(ball.id)) return;
      first.set(ball.id, {
        depth: manifold.penetrationDepth,
        speed: Math.abs(ball.motionProperties.linearVelocity[1]),
        points: manifold.numContactPoints,
      });
    },
  };

  const reset = (): void => {
    first.clear();
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [x(i), heights[i]! + 0.5, 0], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    });
  };
  stage.every(6500, reset);

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    const parts = ids.map((id, i) => {
      const f = first.get(id);
      return f ? `${heights[i]} m: ${f.speed.toFixed(1)} m/s, depth ${f.depth.toFixed(3)}` : `${heights[i]} m: falling`;
    });
    stage.say(stage.preview ? parts.map((p) => p.replace(/.*?: /, '').replace(/ m\/s.*/, '')).join(' · ') + ' m/s' : parts.join('    '));
  });
  return stage.dispose;
};

export default mount;
