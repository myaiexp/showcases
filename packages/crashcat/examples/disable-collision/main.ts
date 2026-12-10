// Turning layer collisions off: a trapdoor floor that stops colliding
// with the balls on it
import {
  addBroadphaseLayer,
  addObjectLayer,
  box,
  createWorld,
  createWorldSettings,
  disableCollision,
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
  const stage = createStage(el, ctx, { camera: [8, 5, 10], target: [0, 1.5, 0], hint: 'Toggle the trapdoor; drag to orbit.' });

  registerAll();
  const settings = createWorldSettings();
  const MOVING = addBroadphaseLayer(settings);
  const NOT_MOVING = addBroadphaseLayer(settings);
  const FLOOR = addObjectLayer(settings, NOT_MOVING);
  const TRAPDOOR = addObjectLayer(settings, NOT_MOVING);
  const BALLS = addObjectLayer(settings, MOVING);
  enableCollision(settings, BALLS, FLOOR);
  enableCollision(settings, BALLS, TRAPDOOR);
  enableCollision(settings, BALLS, BALLS);
  const world = createWorld(settings);

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: FLOOR,
    position: [0, -0.5, 0],
  });
  const door = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2, 0.15, 2] }),
    motionType: MotionType.STATIC,
    objectLayer: TRAPDOOR,
    position: [0, 3, 0],
  });
  stage.view(world, floor, { color: 0x8a8f9c });
  const doorView = stage.view(world, door, { color: 0xffb347 });

  // The world keeps a reference to its settings, so changing the layer table takes effect at the next step.
  let open = false;
  const setOpen = (o: boolean): void => {
    open = o;
    if (open) {
      disableCollision(world.settings, BALLS, TRAPDOOR);
      // Balls resting on the door may be asleep, and a sleeping body doesn't fall: wake them.
      rigidBody.wakeInAABB(world, [-2.5, 2.5, -2.5, 2.5, 9, 2.5]);
    }
    else {
      enableCollision(world.settings, BALLS, TRAPDOOR);
    }
    doorView.material.opacity = open ? 0.25 : 1;
    doorView.material.transparent = open;
    stage.say(open ? 'disableCollision(BALLS, TRAPDOOR): the balls drop through' : 'enableCollision(BALLS, TRAPDOOR): the door holds them');
  };
  stage.toggle('Trapdoor open', { checked: false, onChange: setOpen });

  const ball = sphere.create({ radius: 0.25 });
  const ids: number[] = [];
  const fill = (): void => {
    for (const id of ids.splice(0)) rigidBody.remove(world, rigidBody.get(world, id)!);
    for (let i = 0; i < (stage.preview ? 30 : 60); i++) {
      const body = rigidBody.create(world, {
        shape: ball,
        motionType: MotionType.DYNAMIC,
        objectLayer: BALLS,
        position: [(Math.random() - 0.5) * 3, 3.6 + i * 0.12, (Math.random() - 0.5) * 3],
      });
      stage.view(world, body, { color: `hsl(${i * 23}, 75%, 62%)` });
      ids.push(body.id);
    }
  };
  stage.button('Refill', () => {
    setOpen(false);
    fill();
  });
  fill();
  setOpen(false);
  if (stage.preview) {
    stage.every(4000, (i) => {
      if (i % 2 === 0) setOpen(true);
      else {
        setOpen(false);
        fill();
      }
    });
  }

  stage.tick((dt) => updateWorld(world, undefined, dt));
  return stage.dispose;
};

export default mount;
