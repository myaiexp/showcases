// Dozens of bodies share one hull shape object
import { box, convexHull, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 6, 9], target: [0, 1.2, 0] });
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

  // Built once: the hull computation and the shape's memory are paid for a single time.
  const crystal = convexHull.create({
    positions: [0, 0.7, 0, 0.35, 0.2, 0.35, -0.35, 0.2, 0.35, 0.35, 0.2, -0.35, -0.35, 0.2, -0.35, 0.3, -0.5, 0.3, -0.3, -0.5, 0.3, 0.3, -0.5, -0.3, -0.3, -0.5, -0.3],
  });
  const ids: number[] = [];
  stage.every(stage.preview ? 220 : 180, () => {
    const body = rigidBody.create(world, {
      shape: crystal, // the same object for every body
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3.5, 5, (Math.random() - 0.5) * 3.5],
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
    });
    stage.view(world, body);
    ids.push(body.id);
    if (ids.length > (stage.preview ? 50 : 90)) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const shapes = new Set(ids.map((id) => rigidBody.get(world, id)!.shape));
    stage.say(`${ids.length} bodies, ${shapes.size} hull shape instance${shapes.size === 1 ? '' : 's'}`);
  });
  return stage.dispose;
};

export default mount;
