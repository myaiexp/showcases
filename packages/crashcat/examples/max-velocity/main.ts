// Balls shot at 40 m/s are capped by maxLinearVelocity, plates by maxAngularVelocity
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 9, 8], target: [0, 0.2, 0.5], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const caps = [5, 15, 40];
  const colors = [0xff6b6b, 0xffb347, 0x7bd88f];
  const zs = [-4, -2.4, -0.8];
  const balls = caps.map((maxLinearVelocity, i) => {
    const body = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.6 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-7, 0.6, zs[i]!],
      friction: 0,
      linearDamping: 0,
      maxLinearVelocity, // metres per second; the default is 500
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  // Spinning plates, held to 2, 6 and 20 rad/s.
  const spinCaps = [2, 6, 20];
  const plates = spinCaps.map((maxAngularVelocity, i) => {
    const body = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.9, 0.12, 0.3] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-4 + i * 3, 2.5, 3.2],
      gravityFactor: 0,
      angularDamping: 0,
      maxAngularVelocity,
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const go = (): void => {
    balls.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-7, 0.6, zs[i]!], quat.create(), true);
      // Asking for 40 m/s: the setter clamps to this body's maximum.
      rigidBody.setLinearVelocity(world, b, [40, 0, 0]);
    });
    plates.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-4 + i * 3, 2.5, 3.2], quat.create(), true);
      rigidBody.setAngularVelocity(world, b, [0, 30, 0]);
    });
  };
  go();
  stage.every(3000, go);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const v = balls.map((id) => rigidBody.get(world, id)!.motionProperties.linearVelocity[0].toFixed(0));
    stage.say(stage.preview ? `limits ${caps.join(' / ')} m/s` : `maxLinearVelocity ${caps.join(' / ')} m/s, now ${v.join(' / ')}   maxAngularVelocity ${spinCaps.join(' / ')} rad/s`);
  });
  return stage.dispose;
};

export default mount;
