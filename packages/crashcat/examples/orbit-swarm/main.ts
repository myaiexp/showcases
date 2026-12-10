// Orbiting swarm: in a world without gravity
// a force towards a sun keeps a ring of bodies in orbit
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { randomQuat, quat, type Vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 13, 15],
    target: [0, 0, 0],
    spin: 0.05,
    hint: 'Gravity strength sets how hard the sun pulls; drag to orbit.',
  });
  // World gravity off: the only pull is the one added below.
  const { world, MOVING, STATIC } = quickWorld([0, 0, 0]);
  const sun = rigidBody.create(world, {
    shape: sphere.create({ radius: 1.4 }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
  });
  stage.view(world, sun, { color: 0xffd166 });

  const count = stage.preview ? 90 : 260;
  const ids: number[] = [];
  const shapes = [sphere.create({ radius: 0.18 }), box.create({ halfExtents: [0.15, 0.15, 0.15] })];
  let G = 60;
  const spawn = (i: number): void => {
    const r = 3 + Math.random() * 5;
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 0.8;
    // Circular orbit speed for this radius: v = sqrt(G / r).
    const v = Math.sqrt(G / r);
    const body = rigidBody.create(world, {
      shape: shapes[i % 2]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [Math.cos(a) * r, y, Math.sin(a) * r],
      quaternion: randomQuat(quat.create()),
      linearDamping: 0,
      allowSleeping: false,
      restitution: 0.5,
    });
    rigidBody.setLinearVelocity(world, body, [-Math.sin(a) * v, 0, Math.cos(a) * v]);
    stage.view(world, body, { color: `hsl(${180 + r * 18}, 80%, ${55 + (i % 3) * 8}%)` });
    ids.push(body.id);
  };
  for (let i = 0; i < count; i++) spawn(i);

  stage.slider('Gravity strength', { min: 10, max: 150, step: 5, value: G, onInput: (v) => (G = v) });

  const pull: Vec3 = [0, 0, 0];
  stage.tick((dt) => {
    // Forces accumulate until the next step and then clear, so they are added before every step.
    for (const id of ids) {
      const body = rigidBody.get(world, id)!;
      const [x, y, z] = body.position;
      const d2 = x * x + y * y + z * z;
      const d = Math.sqrt(d2);
      const mass = 1 / body.motionProperties.invMass;
      const f = (G * mass) / Math.max(d2, 1);
      pull[0] = (-x / d) * f;
      pull[1] = (-y / d) * f;
      pull[2] = (-z / d) * f;
      rigidBody.addForce(world, body, pull, true);
    }
    updateWorld(world, undefined, dt);
    // Anything flung out of the system comes back on a fresh orbit.
    for (const id of ids) {
      const body = rigidBody.get(world, id)!;
      if (Math.hypot(...body.position) > 16) {
        const a = Math.random() * Math.PI * 2;
        const r = 4 + Math.random() * 3;
        const v = Math.sqrt(G / r);
        rigidBody.setPosition(world, body, [Math.cos(a) * r, 0, Math.sin(a) * r], true);
        rigidBody.setLinearVelocity(world, body, [-Math.sin(a) * v, 0, Math.cos(a) * v]);
      }
    }
  });
  stage.say(`${count} bodies, zero world gravity, an inverse-square addForce towards the sun every step`);
  return stage.dispose;
};

export default mount;
