// A static slab carries boxes along by setting a surface velocity
// on its contacts
import { box, type Listener, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [3, 5, 10], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -2.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const belt = rigidBody.create(world, {
    shape: box.create({ halfExtents: [4.5, 0.25, 1.4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.25, 0],
    friction: 1,
  });
  stage.view(world, belt, { color: 0x55596a });

  // The belt never moves. Its contacts are told the surface under the box is moving instead.
  // The value is the surface velocity of body 2 relative to body 1, so flip it with the order.
  const BELT_SPEED = 2.5; // m/s towards +x
  const carry: Listener['onContactAdded'] = (a, b, _manifold, settings) => {
    if (a.id !== belt.id && b.id !== belt.id) return;
    const sign = a.id === belt.id ? -1 : 1;
    settings.relativeLinearSurfaceVelocity[0] = sign * BELT_SPEED;
  };
  const listener: Listener = { onContactAdded: carry, onContactPersisted: carry };

  const crate = box.create({ halfExtents: [0.45, 0.45, 0.45] });
  const ids: number[] = [];
  stage.every(stage.preview ? 900 : 1100, () => {
    const b = rigidBody.create(world, {
      shape: crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-4 + Math.random(), 1.2, (Math.random() - 0.5) * 1.4],
      quaternion: quat.setAxisAngle(quat.create(), [0, 1, 0], Math.random() * 3),
      friction: 1,
    });
    stage.view(world, b);
    ids.push(b.id);
    if (ids.length > 12) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? `surface velocity ${BELT_SPEED} m/s` : `relativeLinearSurfaceVelocity.x = ${BELT_SPEED} m/s on the belt's contacts`);
  return stage.dispose;
};

export default mount;
