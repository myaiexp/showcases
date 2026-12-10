// Five boxes on one ramp with friction 0 to 0.8: the slick ones slide
// the grippy ones hold
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 7, 12], target: [0, 1.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // A ramp tilted 25 degrees about z, sloping down towards +x.
  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], -0.436);
  const ramp = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.2, 5.4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 2.6, 0],
    quaternion: tilt,
    friction: 1, // combined with each box by geometric mean: sqrt(friction * 1)
  });
  stage.view(world, ramp, { color: 0x8a8f9c });

  const frictions = [0, 0.1, 0.2, 0.4, 0.8];
  const colors = [0x6c8cff, 0x4dd0e1, 0x7bd88f, 0xffb347, 0xff6b6b];
  const z = (i: number): number => -4 + i * 2;
  const place = (i: number): Vec3 => {
    const p = vec3.fromValues(-3, 0.2 + 0.5, z(i)); // on the ramp's surface, in its local frame
    vec3.transformQuat(p, p, tilt);
    return vec3.add(p, p, [0, 2.6, 0]);
  };
  const ids = frictions.map((friction, i) => {
    const b = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: place(i),
      quaternion: tilt,
      friction,
    });
    stage.view(world, b, { color: colors[i] });
    return b.id;
  });

  stage.every(6000, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, place(i), tilt, true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`friction ${frictions.join(' · ')}`);
  return stage.dispose;
};

export default mount;
