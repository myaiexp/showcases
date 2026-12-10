// invMassScale per contact: one crate behaves 10x heavier, one as if immovable
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 9.5], target: [0, 0.4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // Same crates, same ball; the scale applies to the crate's inverse mass in contacts with the ball.
  const lanes = [
    { z: -3, scale: 1, color: 0x7bd88f, label: 'scale 1' },
    { z: 0, scale: 0.1, color: 0xffb347, label: 'scale 0.1 (10x heavier)' },
    { z: 3, scale: 0, color: 0xff6b6b, label: 'scale 0 (immovable)' },
  ];
  const crateIds = new Set<number>();
  const scaleOf = new Map<number, number>();
  const crates = lanes.map((lane) => {
    const c = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.6, 0.6, 0.6] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [1, 0.6, lane.z],
      friction: 0,
      linearDamping: 0,
    });
    crateIds.add(c.id);
    scaleOf.set(c.id, lane.scale);
    stage.view(world, c, { color: lane.color });
    return c.id;
  });
  const balls = lanes.map((lane) => {
    const b = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.5 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-5, 0.5, lane.z],
      friction: 0,
      linearDamping: 0,
    });
    stage.view(world, b, { color: 0xf4f1ea });
    return b.id;
  });

  const rescale: Listener['onContactAdded'] = (a, b, _m, settings) => {
    if (crateIds.has(a.id) && !crateIds.has(b.id)) settings.invMassScale1 = scaleOf.get(a.id)!;
    else if (crateIds.has(b.id) && !crateIds.has(a.id)) settings.invMassScale2 = scaleOf.get(b.id)!;
  };
  const listener: Listener = { onContactAdded: rescale, onContactPersisted: rescale };

  const go = (): void => {
    lanes.forEach((lane, i) => {
      const c = rigidBody.get(world, crates[i]!)!;
      rigidBody.setTransform(world, c, [1, 0.6, lane.z], quat.create(), true);
      rigidBody.setLinearVelocity(world, c, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, c, [0, 0, 0]);
      const b = rigidBody.get(world, balls[i]!)!;
      rigidBody.setTransform(world, b, [-5, 0.5, lane.z], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [8, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
    });
  };
  go();
  stage.every(4000, go);

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'invMassScale 1 · 0.1 · 0' : lanes.map((l) => l.label).join('   |   '));
  return stage.dispose;
};

export default mount;
