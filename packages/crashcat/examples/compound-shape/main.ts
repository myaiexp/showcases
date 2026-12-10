// Jacks made of three crossing capsules tumble as single bodies
import { box, capsule, compound, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [4, 5, 8], target: [0, 0.8, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.5,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Three capsules, one per axis: each child is a position, a quaternion and a shape.
  const arm = capsule.create({ halfHeightOfCylinder: 0.45, radius: 0.14 });
  const none = quat.create();
  const jack = compound.create({
    children: [
      { position: [0, 0, 0], quaternion: none, shape: arm },
      { position: [0, 0, 0], quaternion: quat.setAxisAngle(quat.create(), [0, 0, 1], Math.PI / 2), shape: arm },
      { position: [0, 0, 0], quaternion: quat.setAxisAngle(quat.create(), [1, 0, 0], Math.PI / 2), shape: arm },
    ],
  });

  const colors = [0xff6b6b, 0xffb347, 0xffe066, 0x7bd88f, 0x4dd0e1, 0xb48cff];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 450 : 320, () => {
    const body = rigidBody.create(world, {
      shape: jack,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3, 5, (Math.random() - 0.5) * 3],
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
      restitution: 0.5,
    });
    stage.view(world, body, { color: colors[n++ % colors.length] });
    ids.push(body.id);
    if (ids.length > (stage.preview ? 14 : 24)) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say('compound.create({ children: [capsule, capsule, capsule] })');
  return stage.dispose;
};

export default mount;
