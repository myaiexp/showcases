// Minimum bounce velocity: below solver.minVelocityForRestitution a bouncy ball just stops
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3, 10], target: [0, 1.6, 0], spin: 0, hint: 'Raise the threshold: the balls from low drops stop bouncing.' });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 2] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  stage.view(world, ground, { color: 0xd9d4c7 });

  // Seven equally bouncy balls dropped from 0.4 m up to 3.4 m.
  const ids: number[] = [];
  const heights = [0.4, 0.9, 1.4, 1.9, 2.4, 2.9, 3.4];
  heights.forEach((h, i) => {
    const body = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.25 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(i - 3) * 1.2, h, 0],
      restitution: 0.9,
      allowSleeping: false,
    });
    stage.view(world, body, { color: `hsl(${i * 40}, 75%, 60%)` });
    if (!stage.preview) stage.label(`${h} m`, () => [(i - 3) * 1.2, 3.9, 0]);
    ids.push(body.id);
  });
  const drop = (): void => {
    ids.forEach((id, i) => {
      const body = rigidBody.get(world, id)!;
      rigidBody.setPosition(world, body, [(i - 3) * 1.2, heights[i]!, 0], true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
    });
  };
  stage.every(5000, drop);

  // Impact speed from a drop of h metres is sqrt(2 g h): 2.8 m/s from 0.4 m, 8.2 m/s from 3.4 m.
  const set = (v: number): void => {
    world.settings.solver.minVelocityForRestitution = v;
    stage.say(`minVelocityForRestitution = ${v} m/s: slower impacts don't bounce at all`);
  };
  stage.slider('minVelocityForRestitution', { min: 0, max: 8, step: 0.5, value: 1, format: (v) => `${v} m/s`, onInput: set });
  set(stage.preview ? 5 : 1);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  return stage.dispose;
};

export default mount;
