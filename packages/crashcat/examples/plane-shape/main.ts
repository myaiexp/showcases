// Two bounded planes form a valley; balls roll down and settle at the bottom
import { MotionType, plane, rigidBody, sphere, updateWorld } from 'crashcat';
import { plane3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 6, 11], target: [0, 2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  // A plane is a normal and a constant (point · normal + constant = 0); the side opposite the
  // normal is solid. halfExtent bounds the finite patch that is drawn and put in the broadphase.
  for (const side of [-1, 1]) {
    const normal = vec3.normalize(vec3.create(), [-side * 0.45, 1, 0]);
    const slope = rigidBody.create(world, {
      shape: plane.create({ plane: plane3.fromNormalAndConstant(plane3.create(), normal, 0), halfExtent: 6 }),
      motionType: MotionType.STATIC, // planes have no mass: static only
      objectLayer: STATIC,
      position: [0, 0, 0],
      friction: 0.4,
    });
    stage.view(world, slope, { color: side < 0 ? 0xc7cbd4 : 0xb9c4a8 });
  }

  const ball = sphere.create({ radius: 0.45 });
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 500 : 420, () => {
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 6, 5 + Math.random(), (Math.random() - 0.5) * 6],
      friction: 0.4,
      restitution: 0.3,
    });
    stage.view(world, b);
    n++;
    ids.push(b.id);
    if (ids.length > 26) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`two plane shapes, ${n} balls dropped`);
  return stage.dispose;
};

export default mount;
