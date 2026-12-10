// The quick start: register, define layers, create a world, add a ground
// and a stack of boxes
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
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [14, 10, 20], target: [0, 4, 0], hint: 'Drop restacks the boxes; drag to orbit.' });

  // Register all shapes and constraints before anything collides.
  registerAll();

  // Two broadphase layers, one object layer in each, and which object layers collide.
  const worldSettings = createWorldSettings();
  const BROADPHASE_LAYER_MOVING = addBroadphaseLayer(worldSettings);
  const BROADPHASE_LAYER_NOT_MOVING = addBroadphaseLayer(worldSettings);
  const OBJECT_LAYER_MOVING = addObjectLayer(worldSettings, BROADPHASE_LAYER_MOVING);
  const OBJECT_LAYER_NOT_MOVING = addObjectLayer(worldSettings, BROADPHASE_LAYER_NOT_MOVING);
  enableCollision(worldSettings, OBJECT_LAYER_MOVING, OBJECT_LAYER_NOT_MOVING);
  enableCollision(worldSettings, OBJECT_LAYER_MOVING, OBJECT_LAYER_MOVING);
  worldSettings.gravity = [0, -9.81, 0];

  const world = createWorld(worldSettings);

  // A static ground: a 20 x 2 x 20 m box.
  const ground = rigidBody.create(world, {
    motionType: MotionType.STATIC,
    shape: box.create({ halfExtents: [10, 1, 10] }),
    objectLayer: OBJECT_LAYER_NOT_MOVING,
  });
  stage.view(world, ground, { color: 0xd9d4c7 });

  // A stack of five 2 m dynamic boxes, nudged a little off centre so the stack topples.
  const ids: number[] = [];
  for (let i = 0; i < 5; i++) {
    const body = rigidBody.create(world, {
      motionType: MotionType.DYNAMIC,
      shape: box.create({ halfExtents: [1, 1, 1] }),
      objectLayer: OBJECT_LAYER_MOVING,
      position: [i * 0.45, 2 + i * 2, 0],
    });
    stage.view(world, body);
    ids.push(body.id);
  }

  const drop = (): void => {
    ids.forEach((id, i) => {
      const body = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, body, [i * 0.45, 3 + i * 2.2, 0], [0, 0, 0, 1], true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, body, [0, 0, 0]);
    });
  };
  stage.button('Drop', drop);
  if (stage.preview) stage.every(6000, drop);

  // One step per frame; `undefined` means no listener.
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('createWorld, a static ground and five dynamic boxes, stepped with updateWorld');
  return stage.dispose;
};

export default mount;
