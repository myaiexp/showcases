// Balls that touch the shelf are moved to a layer that ignores it
// and fall through
import {
  addBroadphaseLayer,
  addObjectLayer,
  box,
  createWorld,
  createWorldSettings,
  enableCollision,
  type Listener,
  MotionType,
  registerAll,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

registerAll();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 5, 10], target: [0, 2.5, 0] });

  // Layers: FLOOR and SHELF are static; BALL collides with both, GHOST (a ball that has passed
  // through the shelf) collides with the floor only.
  const settings = createWorldSettings();
  const BP_MOVING = addBroadphaseLayer(settings);
  const BP_STATIC = addBroadphaseLayer(settings);
  const BALL = addObjectLayer(settings, BP_MOVING);
  const GHOST = addObjectLayer(settings, BP_MOVING);
  const FLOOR = addObjectLayer(settings, BP_STATIC);
  const SHELF = addObjectLayer(settings, BP_STATIC);
  enableCollision(settings, BALL, FLOOR);
  enableCollision(settings, BALL, SHELF);
  enableCollision(settings, BALL, BALL);
  enableCollision(settings, GHOST, FLOOR);
  const world = createWorld(settings);

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: FLOOR,
    position: [0, -0.5, 0],
  });
  const shelf = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2, 0.15, 2] }),
    motionType: MotionType.STATIC,
    objectLayer: SHELF,
    position: [0, 2.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });
  stage.view(world, shelf, { color: 0x8a8f9c });

  // Never change layers inside a callback: note the ids, switch after the step.
  const touched = new Set<number>();
  const listener: Listener = {
    onContactAdded: (a, b) => {
      if (a.id === shelf.id) touched.add(b.id);
      else if (b.id === shelf.id) touched.add(a.id);
    },
  };

  const ballShape = sphere.create({ radius: 0.4 });
  stage.every(stage.preview ? 700 : 600, () => {
    const ball = rigidBody.create(world, {
      shape: ballShape,
      motionType: MotionType.DYNAMIC,
      objectLayer: BALL,
      position: [(Math.random() - 0.5) * 3, 8, (Math.random() - 0.5) * 3],
      restitution: 0.4,
    });
    const view = stage.view(world, ball, { color: 0xffb347 });
    stage.after(1700, () => {
      // Changing the layer a short while after the first touch lets the bounce show first.
      if (touched.delete(ball.id)) {
        const b = rigidBody.get(world, ball.id);
        if (b) rigidBody.setObjectLayer(world, b, GHOST);
        view.material.color.set(0x7bd88f);
      }
    });
    stage.after(5500, () => {
      const b = rigidBody.get(world, ball.id);
      if (b) rigidBody.remove(world, b);
    });
  });

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'orange: BALL layer, green: GHOST layer' : 'orange balls (BALL layer) land on the shelf; green ones (GHOST layer, set with setObjectLayer) fall through it');
  return stage.dispose;
};

export default mount;
