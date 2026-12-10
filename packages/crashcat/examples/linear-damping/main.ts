// Four balls leave the same line at the same speed with different linearDamping
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 8, 8], target: [0, 0.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const dampings = [0, 0.5, 1.5, 4];
  const colors = [0x6c8cff, 0x7bd88f, 0xffb347, 0xff6b6b];
  const z = (i: number): number => -3.3 + i * 2.2;
  const ids = dampings.map((linearDamping, i) => {
    const body = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.7 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-7, 0.7, z(i)],
      friction: 0,
      linearDamping, // the default is 0.05
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const launch = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-7, 0.7, z(i)], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [8, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    });
  };
  launch();
  stage.every(3500, launch);

  // Damping is also a plain property of motionProperties and can change at any time.
  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`linearDamping ${dampings.join(' · ')}`);
  return stage.dispose;
};

export default mount;
