// onBodyPairValidate: same-coloured balls pass through each other
// different colours collide
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 5, 8], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const base = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2.5, 0.25, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.25, 0],
    userData: 'floor',
  });
  stage.view(world, base, { color: 0xc7cbd4 });
  for (const [x, z, hx, hz] of [[0, -2.5, 2.5, 0.15], [0, 2.5, 2.5, 0.15], [-2.5, 0, 0.15, 2.5], [2.5, 0, 0.15, 2.5]] as const) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 0.6, hz] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 0.6, z],
      userData: 'floor',
    });
    stage.view(world, wall, { color: 0x8a8f9c, opacity: 0.6 });
  }

  // Runs after the broadphase finds an overlapping pair and before any narrowphase work.
  const listener: Listener = {
    onBodyPairValidate: (a, b) => {
      const sameTeam = a.userData !== 'floor' && a.userData === b.userData;
      return !sameTeam; // false: skip this pair entirely
    },
  };

  const ball = sphere.create({ radius: 0.4 });
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 300 : 240, () => {
    const team = n++ % 2 ? 'blue' : 'red';
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 2, 4, (Math.random() - 0.5) * 2],
      userData: team,
      friction: 0.4,
    });
    stage.view(world, b, { color: team === 'red' ? 0xff6b6b : 0x6c8cff });
    ids.push(b.id);
    if (ids.length > 36) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'same colour: no collision' : 'balls of the same colour skip collision with each other; red and blue still collide');
  return stage.dispose;
};

export default mount;
