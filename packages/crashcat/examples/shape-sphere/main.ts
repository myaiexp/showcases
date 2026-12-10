// Spheres of four radii roll down a ramp together
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, type Vec3, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 8, 12], target: [0, 1.8, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const tilt = quat.setAxisAngle(quat.create(), [0, 0, 1], -0.3);
  const ramp = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.2, 5.2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3, 0],
    quaternion: tilt,
    friction: 0.8,
  });
  stage.view(world, ramp, { color: 0x8a8f9c });

  const radii = [0.3, 0.5, 0.7, 0.9];
  const colors = [0xff6b6b, 0xffb347, 0x7bd88f, 0x6c8cff];
  const start = (i: number): Vec3 => {
    const p = vec3.fromValues(-4.8, 0.2 + radii[i]!, -3.6 + i * 2.4);
    vec3.transformQuat(p, p, tilt);
    return vec3.add(p, p, [0, 3, 0]);
  };
  const ids = radii.map((radius, i) => {
    // sphere.create({ radius, density? }): density defaults to 1000 kg/m³.
    const b = rigidBody.create(world, {
      shape: sphere.create({ radius }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: start(i),
      friction: 0.8,
    });
    stage.view(world, b, { color: colors[i] });
    return b.id;
  });

  stage.every(5500, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, start(i), quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`radius ${radii.join(' · ')}`);
  return stage.dispose;
};

export default mount;
