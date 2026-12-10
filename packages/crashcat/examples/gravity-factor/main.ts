// Balls with gravityFactor 0, 0.25, 1 and 2 are released from the same height
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 12], target: [0, 3.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const factors = [0, 0.25, 1, 2];
  const colors = [0xb48cff, 0x4dd0e1, 0xffb347, 0xff6b6b];
  const x = (i: number): number => -4.2 + i * 2.8;
  const ids = factors.map((gravityFactor, i) => {
    const body = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.6 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x(i), 8, 0],
      restitution: 0.6,
      gravityFactor, // multiplies the world's gravity for this body only
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const release = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [x(i), 8, 0], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    });
  };
  stage.every(5000, release);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`gravityFactor ${factors.join(' · ')}`);
  return stage.dispose;
};

export default mount;
