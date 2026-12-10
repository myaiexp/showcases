// What each shape costs: the same pile of 120 bodies, timed per step, for each shape type
import { box, capsule, convexHull, cylinder, MotionType, rigidBody, type Shape, sphere, updateWorld, type World } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1.5, 0], hint: 'Pick a shape; the readout averages the time per updateWorld call.' });

  // The README's cost order, cheapest first.
  const kinds: { name: string; shape: Shape }[] = [
    { name: 'sphere', shape: sphere.create({ radius: 0.3 }) },
    { name: 'box', shape: box.create({ halfExtents: [0.27, 0.27, 0.27] }) },
    { name: 'capsule', shape: capsule.create({ halfHeightOfCylinder: 0.2, radius: 0.22 }) },
    { name: 'cylinder', shape: cylinder.create({ halfHeight: 0.25, radius: 0.28 }) },
    {
      name: 'convex hull',
      shape: convexHull.create({ positions: Array.from({ length: 24 }, (_, i) => [Math.cos(i * 2.4) * 0.3, ((i % 6) - 2.5) * 0.1, Math.sin(i * 2.4) * 0.3]).flat() }),
    },
  ];
  const count = stage.preview ? 60 : 120;
  let world: World;
  let samples: number[] = [];
  let current = 0;
  const build = (k: number): void => {
    current = k;
    stage.clearViews();
    const q = quickWorld();
    world = q.world;
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [4, 0.5, 4] }), motionType: MotionType.STATIC, objectLayer: q.STATIC, position: [0, -0.5, 0] });
    stage.view(world, ground, { color: 0xd9d4c7 });
    for (let i = 0; i < count; i++) {
      const body = rigidBody.create(world, {
        shape: kinds[k]!.shape,
        motionType: MotionType.DYNAMIC,
        objectLayer: q.MOVING,
        position: [((i % 5) - 2) * 0.7, 1 + Math.floor(i / 25) * 0.8, ((Math.floor(i / 5) % 5) - 2) * 0.7],
        quaternion: randomQuat(quat.create()),
        // Kept awake so every frame does the same work.
        allowSleeping: false,
      });
      stage.view(world, body, { color: `hsl(${k * 60 + 10}, 75%, 60%)` });
    }
    samples = [];
  };
  build(0);
  stage.select('Shape', { options: kinds.map((k, i) => ({ value: i, label: k.name })), value: 0, onChange: build });
  if (stage.preview) stage.every(4000, (i) => build((i + 1) % kinds.length));

  stage.tick((dt) => {
    const t0 = performance.now();
    updateWorld(world, undefined, dt);
    samples.push(performance.now() - t0);
    if (samples.length > 60) samples.shift();
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    stage.say(`${count} ${kinds[current]!.name}s: ${avg.toFixed(2)} ms per step`);
  });
  return stage.dispose;
};

export default mount;
