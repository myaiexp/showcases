// A triangle mesh serialized with JSON.stringify and revived with JSON.parse
import { MotionType, rigidBody, sphere, triangleMesh, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';
import { heightGrid } from './terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 13], target: [0, 0.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // "Offline": the expensive build (sanitising, active edges, BVH) happens once.
  const t0 = performance.now();
  const built = triangleMesh.create({ ...heightGrid(stage.preview ? 24 : 48, 8, (x, z) => 0.8 * Math.sin(x * 1.1) * Math.cos(z * 1.1)) });
  const buildMs = performance.now() - t0;
  const json = JSON.stringify(built); // save this to a file or bundle it with the app

  // "Runtime": parse and use. No create call, no build step.
  const t1 = performance.now();
  const revived: typeof built = JSON.parse(json);
  const parseMs = performance.now() - t1;

  // The same mesh twice, side by side: the built shape on the left, the revived one on the right.
  const sides = [
    { x: -4.5, shape: built, color: 0xc7cbd4, name: 'built' },
    { x: 4.5, shape: revived, color: 0xb9c4a8, name: 'revived' },
  ];
  for (const side of sides) {
    const body = rigidBody.create(world, {
      shape: side.shape,
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [side.x, 0, 0],
      friction: 0.4,
    });
    stage.view(world, body, { color: side.color });
  }

  const ball = sphere.create({ radius: 0.35 });
  const live: number[] = [];
  const drops = [0.3, -0.9, 1.4, -2, 2.2, 0.8, -1.5, 3];
  let n = 0;
  stage.every(stage.preview ? 380 : 320, () => {
    const dz = drops[n++ % drops.length]!;
    for (const side of sides) {
      const b = rigidBody.create(world, {
        shape: ball,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [side.x + dz * 0.8, 4, dz],
        restitution: 0.3,
      });
      stage.view(world, b, { color: side.color === 0xc7cbd4 ? 0x6c8cff : 0xffb347 });
      live.push(b.id);
    }
    while (live.length > 36) {
      const old = rigidBody.get(world, live.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(
    stage.preview
      ? `build ${buildMs.toFixed(0)} ms, parse ${parseMs.toFixed(0)} ms`
      : `built in ${buildMs.toFixed(0)} ms, ${(json.length / 1024).toFixed(0)} kB of JSON, parsed in ${parseMs.toFixed(0)} ms`,
  );
  return stage.dispose;
};

export default mount;
