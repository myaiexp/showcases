// Tower and cannon: a stacked tower sleeps until cannonballs knock it down
import { box, MotionQuality, MotionType, rigidBody, sphere, updateWorld, type World } from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [12, 7, 12],
    target: [0, 3, 0],
    spin: 0.05,
    hint: 'Click to fire a cannonball where you point; rebuild stacks a fresh tower. Drag to orbit.',
  });
  const levels = stage.preview ? 12 : 18;
  let world: World;
  let MOVING = 0;
  let sleeping = 0;
  let ids: number[] = [];

  // Layers of three planks, each layer turned 90° from the one below.
  const build = (): void => {
    stage.clearViews();
    const q = quickWorld();
    world = q.world;
    MOVING = q.MOVING;
    const ground = rigidBody.create(world, {
      shape: box.create({ halfExtents: [14, 0.5, 14] }),
      motionType: MotionType.STATIC,
      objectLayer: q.STATIC,
      position: [0, -0.5, 0],
    });
    stage.view(world, ground, { color: 0x8a8f9c });
    const plank = box.create({ halfExtents: [1.2, 0.2, 0.38] });
    const turned = quat.setAxisAngle(quat.create(), [0, 1, 0], Math.PI / 2);
    ids = [];
    for (let level = 0; level < levels; level++) {
      const across = level % 2 === 1;
      for (let k = -1; k <= 1; k++) {
        const body = rigidBody.create(world, {
          shape: plank,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: across ? [k * 0.8, 0.2 + level * 0.4, 0] : [0, 0.2 + level * 0.4, k * 0.8],
          quaternion: across ? turned : quat.create(),
          friction: 0.7,
        });
        stage.view(world, body, { color: level % 2 ? 0xe9c46a : 0xf4a261 });
        ids.push(body.id);
      }
    }
  };

  // Cannonballs are fast and small, so they use a linear cast (CCD) to never pass through a plank.
  const ball = sphere.create({ radius: 0.35, density: 4000 });
  const fire = (from: Vec3, toward: Vec3): void => {
    const dir = vec3.normalize(vec3.create(), vec3.subtract(vec3.create(), toward, from));
    const shot = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: from,
      motionQuality: MotionQuality.LINEAR_CAST,
    });
    rigidBody.setLinearVelocity(world, shot, vec3.scale(dir, dir, 30));
    stage.view(world, shot, { color: 0x2b2d33 });
  };

  stage.click((e) => {
    const { origin, direction } = stage.ray(e);
    fire(origin, vec3.scaleAndAdd(vec3.create(), origin, direction, 10));
  });
  stage.button('Rebuild', build);
  build();
  if (stage.preview) {
    stage.every(2500, (i) => {
      if (i % 5 === 4) build();
      else fire([10, 1 + Math.random() * 4, 6], [0, 1 + Math.random() * 5, 0]);
    });
  }

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    sleeping = 0;
    for (const id of ids) if (rigidBody.get(world, id)?.sleeping) sleeping++;
    stage.say(`${ids.length} planks, ${sleeping} asleep`);
  });
  return stage.dispose;
};

export default mount;
