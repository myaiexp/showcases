// One box and one gem hull, scaled into planks and stretched gems, rain onto a floor
import { box, convexHull, MotionType, rigidBody, scaled, type Shape, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 6, 9], target: [0, 1.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.6,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const cube = box.create({ halfExtents: [0.5, 0.5, 0.5] });
  const gem = convexHull.create({ positions: [0, 0.6, 0, 0.5, 0, 0, -0.5, 0, 0, 0, 0, 0.5, 0, 0, -0.5, 0, -0.6, 0] });
  // The wrapped shape is shared; only the scale differs. Boxes and hulls scale on any axis.
  const kinds: { shape: Shape; color: number }[] = [
    { shape: scaled.create({ shape: cube, scale: [3, 0.3, 0.8] }), color: 0xff6b6b }, // a plank
    { shape: scaled.create({ shape: cube, scale: [1.6, 1.6, 0.25] }), color: 0xffb347 }, // a slab
    { shape: scaled.create({ shape: gem, scale: [1.4, 1.4, 1.4] }), color: 0x7bd88f }, // uniform
    { shape: scaled.create({ shape: gem, scale: [2.2, 0.5, 1] }), color: 0x6c8cff }, // flattened
    { shape: scaled.create({ shape: gem, scale: [0.6, 2, 0.6] }), color: 0xb48cff }, // stretched
  ];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 500 : 420, () => {
    const k = kinds[n++ % kinds.length]!;
    const body = rigidBody.create(world, {
      shape: k.shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 5, 6, (Math.random() - 0.5) * 5],
      quaternion: randomQuat(quat.create()),
      friction: 0.6,
    });
    stage.view(world, body, { color: k.color });
    ids.push(body.id);
    if (ids.length > (stage.preview ? 18 : 30)) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('scaled.create({ shape, scale: [x, y, z] })');
  return stage.dispose;
};

export default mount;
