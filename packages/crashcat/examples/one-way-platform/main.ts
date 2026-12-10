// A platform that balls pass upwards and stand on from above, via onContactValidate
import { box, ContactValidateResult, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 5, 9], target: [0, 2.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });
  const platform = rigidBody.create(world, {
    shape: box.create({ halfExtents: [3, 0.15, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3, 0],
  });
  stage.view(world, platform, { color: 0x7bd88f, opacity: 0.85 });

  // After narrowphase, before the contact is kept: a rising ball means the contact is rejected.
  const listener: Listener = {
    onContactValidate: (a, b) => {
      const ball = a.id === platform.id ? b : a;
      if (ball.motionProperties.linearVelocity[1] > 0) return ContactValidateResult.REJECT_CONTACT;
      return ContactValidateResult.ACCEPT_CONTACT;
    },
  };

  const ball = sphere.create({ radius: 0.4 });
  let passed = 0;
  const shoot = (): void => {
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 4, 0.4, (Math.random() - 0.5) * 3],
      restitution: 0.2,
    });
    rigidBody.setLinearVelocity(world, b, [0, 11 + Math.random() * 2, 0]);
    stage.view(world, b);
    passed++;
    stage.after(7000, () => {
      const old = rigidBody.get(world, b.id);
      if (old) rigidBody.remove(world, old);
    });
  };
  shoot();
  stage.every(stage.preview ? 1100 : 900, shoot);

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? `${passed} balls fired upwards` : `${passed} balls fired upwards through the platform; they land on top of it`);
  return stage.dispose;
};

export default mount;
