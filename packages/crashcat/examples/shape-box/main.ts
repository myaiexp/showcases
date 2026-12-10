// A brick wall of box shapes is knocked down by a ball, then rebuilt
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-4, 5, 11], target: [1, 1.6, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.7,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Half extents run from the centre to each face: this brick is 1.6 x 0.6 x 0.8 m.
  const brick = box.create({ halfExtents: [0.8, 0.3, 0.4], density: 600 });
  const palette = [0xff6b6b, 0xffb347, 0xe8825f];
  let bricks: number[] = [];
  let shotId = -1;

  const build = (): void => {
    for (const id of [...bricks, shotId]) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    bricks = [];
    const rows = stage.preview ? 7 : 8;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < 4; col++) {
        const body = rigidBody.create(world, {
          shape: brick,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [2 + (row % 2) * 0.8 + col * 1.6 - 2.4, 0.3 + row * 0.6, 0],
          friction: 0.7,
        });
        stage.view(world, body, { color: palette[(row + col) % 3] });
        bricks.push(body.id);
      }
    }
    // The ball is heavy and fast.
    const ball = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.6, density: 5000 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-8, 1.8, 0],
    });
    rigidBody.setLinearVelocity(world, ball, [14, 3, 0]);
    stage.view(world, ball, { color: 0xf4f1ea });
    shotId = ball.id;
  };
  stage.after(0, build);
  stage.every(8000, build);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('box.create({ halfExtents: [0.8, 0.3, 0.4] })');
  return stage.dispose;
};

export default mount;
