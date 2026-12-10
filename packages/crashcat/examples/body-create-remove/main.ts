// Bodies are created one by one, removed oldest-first, and found again by id
import { box, capsule, cylinder, MotionType, rigidBody, type Shape, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1, 0], hint: 'Click to add a body of your own.' });
  const { world, MOVING, STATIC } = quickWorld();

  // A shallow pit: a floor and four low walls.
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [3, 0.25, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.25, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });
  for (const [x, z, hx, hz] of [[-3, 0, 0.2, 3], [3, 0, 0.2, 3], [0, -3, 3, 0.2], [0, 3, 3, 0.2]] as const) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 0.5, hz] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 0.5, z],
    });
    stage.view(world, wall, { color: 0x8a8f9c });
  }

  const shapes: Shape[] = [
    box.create({ halfExtents: [0.4, 0.4, 0.4] }),
    sphere.create({ radius: 0.45 }),
    capsule.create({ halfHeightOfCylinder: 0.3, radius: 0.3 }),
    cylinder.create({ halfHeight: 0.35, radius: 0.4 }),
  ];

  // Bodies are pooled, so keep ids (never the body object) and look the body up when needed.
  const ids: number[] = [];
  let made = 0;
  let lastRemoved = -1;
  const spawn = (x = (Math.random() - 0.5) * 3, z = (Math.random() - 0.5) * 3): void => {
    const body = rigidBody.create(world, {
      shape: shapes[made++ % shapes.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x, 5, z],
    });
    stage.view(world, body);
    ids.push(body.id);
    if (ids.length > 12) {
      const oldId = ids.shift()!;
      const oldBody = rigidBody.get(world, oldId);
      if (oldBody) rigidBody.remove(world, oldBody);
      lastRemoved = oldId;
    }
  };
  stage.every(stage.preview ? 450 : 600, () => spawn());
  stage.click((e) => {
    const { origin, direction } = stage.ray(e);
    const t = (5 - origin[1]) / direction[1];
    if (t > 0) spawn(origin[0] + direction[0] * t, origin[2] + direction[2] * t);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const stale = lastRemoved < 0 ? '' : `, get(removed id): ${rigidBody.get(world, lastRemoved) ? 'a body' : 'undefined'}`;
    stage.say(stage.preview ? `${ids.length} live, ${made} created` : `${ids.length} live bodies, ${made} created${stale}`);
  });
  return stage.dispose;
};

export default mount;
