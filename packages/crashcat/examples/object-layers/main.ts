// Object layers: crates pile up while ghost balls fall straight through them
import {
  addBroadphaseLayer,
  addObjectLayer,
  box,
  createWorld,
  createWorldSettings,
  enableCollision,
  MotionType,
  registerAll,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [8, 6, 10], target: [0, 1.5, 0] });

  // Broadphase layers split space for speed; object layers say what collides with what.
  registerAll();
  const settings = createWorldSettings();
  const MOVING = addBroadphaseLayer(settings);
  const NOT_MOVING = addBroadphaseLayer(settings);
  const TERRAIN = addObjectLayer(settings, NOT_MOVING);
  const CRATES = addObjectLayer(settings, MOVING);
  const GHOSTS = addObjectLayer(settings, MOVING);
  // Crates hit the terrain and each other. Ghosts hit only the terrain: never crates, never ghosts.
  enableCollision(settings, CRATES, TERRAIN);
  enableCollision(settings, CRATES, CRATES);
  enableCollision(settings, GHOSTS, TERRAIN);
  const world = createWorld(settings);

  const ground = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: TERRAIN,
    position: [0, -0.5, 0],
  });
  stage.view(world, ground, { color: 0xd9d4c7 });

  const crate = box.create({ halfExtents: [0.35, 0.35, 0.35] });
  const ghost = sphere.create({ radius: 0.3 });
  const spawn = (layer: number, i: number): void => {
    const body = rigidBody.create(world, {
      shape: layer === GHOSTS ? ghost : crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: layer,
      position: [(Math.random() - 0.5) * 2.4, 6 + Math.random() * 2, (Math.random() - 0.5) * 2.4],
      restitution: layer === GHOSTS ? 0.6 : 0.1,
    });
    stage.view(world, body, layer === GHOSTS ? { color: 0x9fe8ff, opacity: 0.55 } : { color: i % 2 ? 0xffb347 : 0xe07a3f });
    stage.after(14000, () => rigidBody.remove(world, body));
  };
  let i = 0;
  stage.every(stage.preview ? 420 : 300, () => spawn(i++ % 3 === 0 ? GHOSTS : CRATES, i));

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('orange crates: layer CRATES; blue ghosts: layer GHOSTS, which collides with TERRAIN only');
  return stage.dispose;
};

export default mount;
