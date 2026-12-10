// Sleeping piles: a warehouse of resting crates costs little once they sleep
// a rolling ball wakes a path
import { box, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [10, 8, 12], target: [0, 0.8, 0], hint: 'Blue crates are asleep. Turn allowSleeping off to see what the pile costs awake.' });
  let world: World;
  let views: View[] = [];
  let ball = -1;
  let allow = true;
  const samples: number[] = [];

  // Crates in tidy stacks, resting on each other from the first step.
  const build = (): void => {
    stage.clearViews();
    const q = quickWorld();
    world = q.world;
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [8, 0.5, 8] }), motionType: MotionType.STATIC, objectLayer: q.STATIC, position: [0, -0.5, 0] });
    stage.view(world, ground, { color: 0xd9d4c7 });
    const crate = box.create({ halfExtents: [0.3, 0.3, 0.3] });
    const n = stage.preview ? 5 : 8;
    views = [];
    for (let x = 0; x < n; x++) {
      for (let z = 0; z < n; z++) {
        for (let y = 0; y < 3; y++) {
          const body = rigidBody.create(world, {
            shape: crate,
            motionType: MotionType.DYNAMIC,
            objectLayer: q.MOVING,
            position: [(x - (n - 1) / 2) * 0.8, 0.3 + y * 0.6, (z - (n - 1) / 2) * 0.8],
            allowSleeping: allow,
          });
          views.push(stage.view(world, body));
        }
      }
    }
    const b = rigidBody.create(world, { shape: sphere.create({ radius: 0.5, density: 3000 }), motionType: MotionType.DYNAMIC, objectLayer: q.MOVING, position: [-7, 0.5, 0] });
    stage.view(world, b, { color: 0x3a3f4a });
    ball = b.id;
    samples.length = 0;
  };
  build();
  stage.toggle('allowSleeping', { checked: true, onChange: (v) => ((allow = v), build()) });

  // Every few seconds the ball rolls in from a random side.
  stage.every(6000, () => {
    const b = rigidBody.get(world, ball)!;
    const a = Math.random() * Math.PI * 2;
    rigidBody.setPosition(world, b, [Math.cos(a) * 7, 0.5, Math.sin(a) * 7], true);
    rigidBody.setLinearVelocity(world, b, [-Math.cos(a) * 9, 0, -Math.sin(a) * 9]);
  });

  stage.tick((dt) => {
    const t0 = performance.now();
    updateWorld(world, undefined, dt);
    samples.push(performance.now() - t0);
    if (samples.length > 60) samples.shift();
    for (const v of views) v.material.color.set(rigidBody.get(world, v.id)!.sleeping ? 0x4d7cff : 0xffa94d);
    const ms = samples.reduce((a, b) => a + b, 0) / samples.length;
    stage.say(`${world.bodies.activeBodyCount} of ${views.length + 1} bodies active, ${ms.toFixed(2)} ms per step`);
  });
  return stage.dispose;
};

export default mount;
