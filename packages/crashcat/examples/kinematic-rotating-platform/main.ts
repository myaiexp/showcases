// A kinematic disc spins up with moveKinematic and flings its riders
import { box, compound, cylinder, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6.5, 8.5], target: [0, 0.8, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 9] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // A cylinder with a low rib on top (a compound), so the rotation is readable.
  const disc = rigidBody.create(world, {
    shape: compound.create({
      children: [
        { position: [0, 0, 0], quaternion: quat.create(), shape: cylinder.create({ halfHeight: 0.2, radius: 3.4 }) },
        { position: [0, 0.22, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [3.2, 0.06, 0.15] }) },
      ],
    }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [0, 0.2, 0],
    friction: 0.9,
  });
  stage.view(world, disc, { color: 0x8a8f9c });

  let riders: number[] = [];
  const load = (): void => {
    for (const id of riders) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    riders = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = 1 + (i % 3) * 0.9;
      const body = rigidBody.create(world, {
        shape: i % 2 ? sphere.create({ radius: 0.35 }) : box.create({ halfExtents: [0.35, 0.35, 0.35] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [Math.cos(a) * r, 0.9, Math.sin(a) * r],
        friction: 0.9,
      });
      stage.view(world, body);
      riders.push(body.id);
    }
  };
  load();

  let angle = 0;
  let clock = 0;
  const target = vec3.create();
  const orientation = quat.create();
  stage.tick((dt) => {
    clock += dt;
    if (clock > 12) {
      clock = 0;
      angle = 0;
      load();
    }
    const speed = 0.4 + clock * 0.4; // rad/s, rising until the riders slide off
    angle += speed * dt;
    quat.setAxisAngle(orientation, [0, 1, 0], angle);
    vec3.set(target, 0, 0.2, 0);
    rigidBody.moveKinematic(disc, target, orientation, dt);
    updateWorld(world, undefined, dt);
    stage.say(`disc speed ${speed.toFixed(1)} rad/s`);
  });
  return stage.dispose;
};

export default mount;
