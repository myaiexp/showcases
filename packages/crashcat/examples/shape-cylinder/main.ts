// Coin-like cylinders pour into a bin and stack
import { box, cylinder, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 6, 8], target: [0, 1.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const walls: [number, number, number, number][] = [[0, -3, 3, 0.2], [0, 3, 3, 0.2], [-3, 0, 0.2, 3], [3, 0, 0.2, 3]];
  const base = rigidBody.create(world, {
    shape: box.create({ halfExtents: [3.2, 0.25, 3.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.25, 0],
  });
  stage.view(world, base, { color: 0xc7cbd4 });
  for (const [x, z, hx, hz] of walls) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 0.7, hz] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 0.7, z],
    });
    stage.view(world, wall, { color: 0x8a8f9c, opacity: 0.6 });
  }

  // The axis of a cylinder is y; halfHeight is half the thickness of a coin.
  const coin = cylinder.create({ halfHeight: 0.08, radius: 0.55 });
  const colors = [0xffe066, 0xffb347, 0xe8c15a];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 130 : 110, () => {
    const body = rigidBody.create(world, {
      shape: coin,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3, 6, (Math.random() - 0.5) * 3],
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
    });
    stage.view(world, body, { color: colors[n++ % colors.length] });
    ids.push(body.id);
    if (ids.length > (stage.preview ? 80 : 130)) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('cylinder.create({ halfHeight: 0.08, radius: 0.55 })');
  return stage.dispose;
};

export default mount;
