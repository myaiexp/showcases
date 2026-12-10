// Bodies carry userData; the contact listener reads it to count each ball's bounces
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

type Pet = { name: string; bounces: number };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4.5, 12], target: [0, 2.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    userData: 'floor', // any value will do
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const names = ['Ada', 'Bo', 'Cy', 'Di', 'Ed'];
  const ids = names.map((name, i) => {
    const pet: Pet = { name, bounces: 0 };
    const ball = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.55 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-4 + i * 2, 4 + i * 1.3, 0],
      restitution: 0.75,
      userData: pet,
    });
    stage.view(world, ball);
    return ball.id;
  });

  // The listener only needs the userData to know what it is looking at.
  const listener: Listener = {
    onContactAdded: (a, b) => {
      const ground = a.userData === 'floor' ? a : b.userData === 'floor' ? b : null;
      if (!ground) return;
      const ball = ground === a ? b : a;
      (ball.userData as Pet).bounces++;
    },
  };

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    // Later, find a body again from a stored id and read what it carries.
    const parts = ids.map((id) => {
      const pet = rigidBody.get(world, id)!.userData as Pet;
      return `${pet.name} ${pet.bounces}`;
    });
    stage.say(`bounces: ${parts.join('   ')}`);
  });
  return stage.dispose;
};

export default mount;
