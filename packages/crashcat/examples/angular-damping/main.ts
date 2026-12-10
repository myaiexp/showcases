// Four floating plates spin at the same rate with different angularDamping
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 3.5], target: [0, 0, 0], spin: 0 });
  const { world, MOVING } = quickWorld([0, 0, 0]);

  const dampings = [0, 0.5, 1.5, 4];
  const colors = [0x6c8cff, 0x7bd88f, 0xffb347, 0xff6b6b];
  const x = (i: number): number => -4.5 + i * 3;
  const plate = box.create({ halfExtents: [1.1, 0.15, 0.35] });
  const ids = dampings.map((angularDamping, i) => {
    const body = rigidBody.create(world, {
      shape: plate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x(i), 0, 0],
      angularDamping, // the default is 0.05
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const spin = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [x(i), 0, 0], quat.create(), true);
      rigidBody.setAngularVelocity(world, b, [0, 6, 0]);
    });
  };
  spin();
  stage.every(5000, spin);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const w = ids.map((id) => rigidBody.get(world, id)!.motionProperties.angularVelocity[1].toFixed(1));
    stage.say(stage.preview ? `damping ${dampings.join(' · ')}` : `angularDamping ${dampings.join(' · ')}   rad/s now: ${w.join(' · ')}`);
  });
  return stage.dispose;
};

export default mount;
