// Ragdolls down the stairs: jointed figures tumble down a flight of steps
import { box, type Listener, MotionType, rigidBody, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';
import { buildRagdoll, type Ragdoll, removeRagdoll } from './ragdoll.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [3, 6, 11],
    target: [0, 3, 0],
    spin: 0.05,
    hint: 'A new ragdoll is thrown from the landing every few seconds; drag to orbit.',
  });
  const { world, MOVING, STATIC } = quickWorld();

  // Eight steps down from a landing, then a floor.
  for (let i = 0; i < 8; i++) {
    const top = 5.6 - i * 0.7;
    const step = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, top / 2, 2.2] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [i - 3.5, top / 2, 0],
    });
    stage.view(world, step, { color: i % 2 ? 0xd9d4c7 : 0xc9c3b4 });
  }
  const landing = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.5, 3.15, 2.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-5.5, 3.15, 0],
  });
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [2, -0.5, 0],
  });
  stage.view(world, landing, { color: 0xc9c3b4 });
  stage.view(world, floor, { color: 0x8a8f9c });

  // The parts of one ragdoll overlap at the joints, so pairs with the same tag skip collision.
  const listener: Listener = {
    onBodyPairValidate: (a, b) => typeof a.userData !== 'number' || a.userData !== b.userData,
  };

  const colours = [0xff6b6b, 0x4dd0e1, 0xffb347, 0xb48cff, 0x7bd88f, 0xff8ad8];
  const live: Ragdoll[] = [];
  let thrown = 0;
  const max = stage.preview ? 3 : 7;
  const throwOne = (): void => {
    if (live.length >= max) removeRagdoll(world, live.shift()!);
    const r = buildRagdoll(world, MOVING, [-5.5, 6.31, (Math.random() - 0.5) * 2], thrown);
    // A shove forward and a spin send it over the edge.
    const spin = (Math.random() - 0.5) * 6;
    for (const id of r.bodies) {
      const body = rigidBody.get(world, id)!;
      rigidBody.setLinearVelocity(world, body, [3 + Math.random() * 2, 1.5, 0]);
      rigidBody.setAngularVelocity(world, body, [0, spin, -2]);
      stage.view(world, body, { color: colours[thrown % colours.length] });
    }
    live.push(r);
    thrown++;
    stage.say(`${live.length} ragdolls of 11 bodies, 6 swing-twist joints and 4 hinges each`);
  };
  throwOne();
  stage.every(stage.preview ? 2600 : 2000, throwOne);

  stage.tick((dt) => updateWorld(world, listener, dt));
  return stage.dispose;
};

export default mount;
