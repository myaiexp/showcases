// Varying steps diverge: the same world stepped at a fixed 1/60 s
// and at uneven steps of the same total
import { box, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1.5, 0], hint: 'Solid: fixed 1/60 s steps. Wireframe: steps that vary but add up to the same time.' });
  let fixed: World;
  let uneven: World;
  let ids: number[] = [];

  const make = (): { world: World; ids: number[] } => {
    const { world, MOVING, STATIC } = quickWorld();
    rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
    const out: number[] = [];
    for (let i = 0; i < 30; i++) {
      out.push(
        rigidBody.create(world, {
          shape: i % 2 ? sphere.create({ radius: 0.3 }) : box.create({ halfExtents: [0.28, 0.28, 0.28] }),
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [((i * 7) % 5) * 0.5 - 1, 2 + i * 0.45, ((i * 3) % 4) * 0.5 - 0.75],
          restitution: 0.3,
        }).id,
      );
    }
    return { world, ids: out };
  };
  const build = (): void => {
    stage.clearViews();
    const a = make();
    const b = make();
    fixed = a.world;
    uneven = b.world;
    ids = a.ids;
    for (const body of fixed.bodies.pool) stage.view(fixed, body, { color: body.motionType === MotionType.STATIC ? 0xd9d4c7 : 0xffb347 });
    for (const id of ids) stage.view(uneven, rigidBody.get(uneven, id)!, { color: 0xff6b6b, wireframe: true });
  };
  build();
  stage.button('Rebuild', build);
  stage.every(9000, build);

  // Each frame both worlds advance 1/60 s: one in a single step, the other in two unequal steps.
  let frame = 0;
  stage.tick(() => {
    updateWorld(fixed, undefined, 1 / 60);
    const split = 0.3 + 0.4 * ((frame++ * 0.618) % 1);
    updateWorld(uneven, undefined, split / 60);
    updateWorld(uneven, undefined, (1 - split) / 60);
    let max = 0;
    for (const id of ids) {
      const p = rigidBody.get(fixed, id)!.position;
      const q = rigidBody.get(uneven, id)!.position;
      max = Math.max(max, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
    }
    stage.say(`same simulated time, different steps: bodies up to ${max.toFixed(3)} m apart`);
  });
  return stage.dispose;
};

export default mount;
