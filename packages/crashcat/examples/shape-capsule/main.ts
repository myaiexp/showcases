// A ball bowls into ten capsule pins
import { box, capsule, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-5, 5, 9], target: [3, 0.8, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const lane = rigidBody.create(world, {
    shape: box.create({ halfExtents: [11, 0.5, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.4,
  });
  stage.view(world, lane, { color: 0xd9d4c7 });

  // The pin: a 0.9 m cylinder section with a hemisphere of radius 0.3 on each end.
  const pin = capsule.create({ halfHeightOfCylinder: 0.45, radius: 0.3, density: 400 });
  let pins: number[] = [];
  let ballId = -1;
  const rack = (): void => {
    for (const id of [...pins, ballId]) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    pins = [];
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k <= row; k++) {
        const body = rigidBody.create(world, {
          shape: pin,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [5 + row * 0.8, 0.75, (k - row / 2) * 0.8],
          friction: 0.4,
        });
        stage.view(world, body, { color: 0xf4f1ea });
        pins.push(body.id);
      }
    }
    const ball = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.5, density: 3000 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-8, 0.5, (Math.random() - 0.5) * 0.8],
      quaternion: quat.create(),
    });
    rigidBody.setLinearVelocity(world, ball, [12, 0, 0]);
    stage.view(world, ball, { color: 0x6c8cff });
    ballId = ball.id;
  };
  stage.after(0, rack);
  stage.every(6500, rack);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('capsule.create({ halfHeightOfCylinder: 0.45, radius: 0.3 })');
  return stage.dispose;
};

export default mount;
