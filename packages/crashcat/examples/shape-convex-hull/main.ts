// Rocks, each the convex hull of a random point cloud, tumble into a bin
import { box, convexHull, MotionType, rigidBody, type Shape, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 6, 8], target: [0, 1.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const base = rigidBody.create(world, {
    shape: box.create({ halfExtents: [3.2, 0.25, 3.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.25, 0],
  });
  stage.view(world, base, { color: 0xc7cbd4 });
  for (const [x, z, hx, hz] of [[0, -3, 3, 0.2], [0, 3, 3, 0.2], [-3, 0, 0.2, 3], [3, 0, 0.2, 3]] as const) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 0.7, hz] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 0.7, z],
    });
    stage.view(world, wall, { color: 0x8a8f9c, opacity: 0.6 });
  }

  // A flat [x, y, z, x, y, z, ...] array. The hull keeps only the outermost points.
  const rock = (): Shape => {
    const positions: number[] = [];
    for (let i = 0; i < 18; i++) {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u) * (0.35 + Math.random() * 0.3);
      positions.push(Math.cos(a) * r * 1.2, u * 0.45, Math.sin(a) * r);
    }
    return convexHull.create({ positions });
  };
  const rocks = Array.from({ length: 8 }, rock);
  const tones = [0xb48cff, 0x8a8f9c, 0xc7a27c, 0x7bd88f];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 380 : 330, () => {
    const body = rigidBody.create(world, {
      shape: rocks[n % rocks.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3, 5, (Math.random() - 0.5) * 3],
      friction: 0.6,
    });
    stage.view(world, body, { color: tones[n++ % tones.length] });
    ids.push(body.id);
    if (ids.length > 38) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('convexHull.create({ positions: [x, y, z, …] })');
  return stage.dispose;
};

export default mount;
