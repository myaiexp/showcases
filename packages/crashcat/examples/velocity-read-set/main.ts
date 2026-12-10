// A ball is shot with setLinearVelocity, a cylinder spun with setAngularVelocity
import { box, cylinder, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [-1, 6, 9.5], target: [-1.5, 1.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const ball = rigidBody.create(world, {
    shape: sphere.create({ radius: 0.5 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [-6, 0.5, 2],
    friction: 0.3,
  });
  // A floating drum: no gravity, so only its angular velocity moves it.
  const drum = rigidBody.create(world, {
    shape: cylinder.create({ halfHeight: 0.6, radius: 0.9 }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [1.5, 2.2, -1.5],
    gravityFactor: 0,
    angularDamping: 0,
  });
  stage.view(world, ball, { color: 0xffb347 });
  stage.view(world, drum, { color: 0x4dd0e1 });

  let speed = 6;
  let spin = 3;
  const launch = (): void => {
    const b = rigidBody.get(world, ball.id)!;
    rigidBody.setTransform(world, b, [-6, 0.5, 2], quat.create(), true);
    rigidBody.setLinearVelocity(world, b, [speed, 0, 0]);
    rigidBody.setAngularVelocity(world, b, [0, 0, -speed / 0.5]);
  };
  launch();
  stage.every(3200, launch);
  rigidBody.setAngularVelocity(world, drum, [0, spin, 0]);
  stage.slider('launch speed (m/s)', { min: 2, max: 12, step: 0.5, value: speed, onInput: (v) => (speed = v) });
  stage.slider('spin (rad/s)', {
    min: -8,
    max: 8,
    step: 0.5,
    value: spin,
    onInput: (v) => {
      spin = v;
      rigidBody.setAngularVelocity(world, drum, [0, spin, 0]);
    },
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const v = rigidBody.get(world, ball.id)!.motionProperties.linearVelocity;
    const w = rigidBody.get(world, drum.id)!.motionProperties.angularVelocity;
    stage.say(`v.x ${v[0].toFixed(1)} m/s   ω.y ${w[1].toFixed(1)} rad/s`);
  });
  return stage.dispose;
};

export default mount;
