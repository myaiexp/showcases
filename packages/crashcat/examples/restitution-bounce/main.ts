// Five balls dropped together, restitution 0 to 0.9
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 14], target: [0, 3.8, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // The default restitution combine mode is MAX, so a floor with 0 leaves each ball's own value.
  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    restitution: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const values = [0, 0.3, 0.5, 0.7, 0.9];
  const colors = [0x6c8cff, 0x4dd0e1, 0x7bd88f, 0xffb347, 0xff6b6b];
  const x = (i: number): number => -4 + i * 2;
  const ids = values.map((restitution, i) => {
    const b = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.6 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x(i), 8, 0],
      restitution,
      linearDamping: 0,
    });
    stage.view(world, b, { color: colors[i] });
    return b.id;
  });

  stage.every(7000, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [x(i), 8, 0], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`restitution ${values.join(' · ')}`);
  return stage.dispose;
};

export default mount;
