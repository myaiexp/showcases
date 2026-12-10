// Solver iterations: a tall stack holds or wobbles depending on how many iterations the solver runs
import { box, MotionType, rigidBody, updateWorld, type World } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 5, 9], target: [0, 3, 0], hint: 'Fewer iterations are cheaper and softer. Restack after changing them.' });
  let velocityIterations = stage.preview ? 2 : 10;
  let positionIterations = 2;
  let world: World;
  const samples: number[] = [];

  // Three towers of 14 boxes; each tower's boxes are a little smaller than the one below.
  const build = (): void => {
    stage.clearViews();
    const q = quickWorld([0, -9.81, 0], (s) => {
      s.solver.velocityIterations = velocityIterations;
      s.solver.positionIterations = positionIterations;
    });
    world = q.world;
    const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: q.STATIC, position: [0, -0.5, 0] });
    stage.view(world, ground, { color: 0xd9d4c7 });
    for (let tower = 0; tower < 3; tower++) {
      let y = 0;
      for (let i = 0; i < 14; i++) {
        const h = 0.22 - i * 0.006;
        const body = rigidBody.create(world, {
          shape: box.create({ halfExtents: [0.4 - i * 0.012, h, 0.4 - i * 0.012] }),
          motionType: MotionType.DYNAMIC,
          objectLayer: q.MOVING,
          position: [(tower - 1) * 2, y + h, 0],
        });
        stage.view(world, body, { color: `hsl(${tower * 120 + i * 6}, 70%, 60%)` });
        y += h * 2;
      }
    }
    samples.length = 0;
  };
  build();
  stage.slider('velocityIterations', { min: 1, max: 30, step: 1, value: velocityIterations, onInput: (v) => (velocityIterations = v) });
  stage.slider('positionIterations', { min: 0, max: 10, step: 1, value: positionIterations, onInput: (v) => (positionIterations = v) });
  stage.button('Restack', build);
  if (stage.preview) {
    stage.every(6000, (i) => {
      velocityIterations = i % 2 ? 2 : 12;
      build();
    });
  }

  stage.tick((dt) => {
    const t0 = performance.now();
    updateWorld(world, undefined, dt);
    samples.push(performance.now() - t0);
    if (samples.length > 60) samples.shift();
    const ms = samples.reduce((a, b) => a + b, 0) / samples.length;
    stage.say(`velocity ${world.settings.solver.velocityIterations}, position ${world.settings.solver.positionIterations} iterations: ${ms.toFixed(2)} ms per step`);
  });
  return stage.dispose;
};

export default mount;
