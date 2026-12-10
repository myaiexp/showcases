// Two worlds in lockstep: identical setup and identical steps give identical results, to the last bit
import { box, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1.5, 0], hint: 'The wireframe is the second world. Nudge moves one of its bodies by a micrometre.' });
  let a: World;
  let b: World;
  let ids: number[] = [];

  // Exactly the same calls in exactly the same order, for both worlds.
  const make = (): { world: World; ids: number[] } => {
    const { world, MOVING, STATIC } = quickWorld();
    rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
    const out: number[] = [];
    for (let i = 0; i < 30; i++) {
      const body = rigidBody.create(world, {
        shape: i % 2 ? sphere.create({ radius: 0.3 }) : box.create({ halfExtents: [0.28, 0.28, 0.28] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        // A fixed pattern, no Math.random: both worlds must start the same.
        position: [((i * 7) % 5) * 0.5 - 1, 2 + i * 0.45, ((i * 3) % 4) * 0.5 - 0.75],
        restitution: 0.3,
      });
      out.push(body.id);
    }
    return { world, ids: out };
  };
  const build = (): void => {
    stage.clearViews();
    const first = make();
    const second = make();
    a = first.world;
    b = second.world;
    ids = first.ids;
    for (const body of a.bodies.pool) stage.view(a, body, { color: body.motionType === MotionType.STATIC ? 0xd9d4c7 : 0xffb347 });
    for (const id of ids) stage.view(b, rigidBody.get(b, id)!, { color: 0x4dd0e1, wireframe: true });
  };
  build();

  const nudge = (): void => {
    const body = rigidBody.get(b, ids[ids.length - 1]!)!;
    rigidBody.setPosition(b, body, [body.position[0] + 1e-6, body.position[1], body.position[2]], true);
  };
  stage.button('Nudge one body 1 µm', nudge);
  stage.button('Rebuild', build);
  if (stage.preview) stage.every(8000, (i) => (i % 2 ? nudge() : build()));

  stage.tick(() => {
    // A fixed step for both: a varying delta is one of the README's ways to break determinism.
    updateWorld(a, undefined, 1 / 60);
    updateWorld(b, undefined, 1 / 60);
    let max = 0;
    for (const id of ids) {
      const p = rigidBody.get(a, id)!.position;
      const q = rigidBody.get(b, id)!.position;
      max = Math.max(max, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
    }
    stage.say(max === 0 ? 'largest difference between the worlds: exactly 0' : `largest difference: ${max.toExponential(2)} m`);
  });
  return stage.dispose;
};

export default mount;
