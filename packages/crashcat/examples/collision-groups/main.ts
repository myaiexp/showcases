// Coloured balls only land on the shelf of their own colour: groups and masks filter the rest
import { bitmask, box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 13], target: [0, 3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // One bit per kind of body. A pair collides when (groupsA & maskB) != 0 and (groupsB & maskA) != 0.
  const G = bitmask.createFlags(['red', 'green', 'blue', 'shelfRed', 'shelfGreen', 'shelfBlue', 'floor'] as const);
  const kinds = [
    { name: 'red', color: 0xff6b6b, ball: G.red, shelf: G.shelfRed, x: -4 },
    { name: 'green', color: 0x7bd88f, ball: G.green, shelf: G.shelfGreen, x: 0 },
    { name: 'blue', color: 0x6c8cff, ball: G.blue, shelf: G.shelfBlue, x: 4 },
  ];

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    collisionGroups: G.floor,
    collisionMask: G.all,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  for (const k of kinds) {
    // The shelf only wants balls of its own colour.
    const shelf = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.3, 0.12, 1.5] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [k.x, 2.4, 0],
      collisionGroups: k.shelf,
      collisionMask: k.ball,
    });
    stage.view(world, shelf, { color: k.color, opacity: 0.85 });
  }

  const ballShape = sphere.create({ radius: 0.4 });
  let n = 0;
  stage.every(stage.preview ? 350 : 280, () => {
    const k = kinds[n++ % kinds.length]!;
    const lane = kinds[Math.floor(Math.random() * 3)]!;
    const ball = rigidBody.create(world, {
      shape: ballShape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [lane.x + (Math.random() - 0.5), 7, (Math.random() - 0.5) * 1.5],
      restitution: 0.2,
      collisionGroups: k.ball,
      collisionMask: k.shelf | G.floor, // balls ignore each other and the other shelves
    });
    stage.view(world, ball, { color: k.color });
    stage.after(4500, () => {
      const b = rigidBody.get(world, ball.id);
      if (b) rigidBody.remove(world, b);
    });
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'each colour lands on its own shelf' : 'a ball collides only with the shelf of its own colour (and the floor)');
  return stage.dispose;
};

export default mount;
