// Balls that touch the lava are only noted by the listener, then removed after the step
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 6, 9], target: [0, 1, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  // A floor with a lava strip across the middle; the strip is marked through userData.
  for (const [x, hx, lava] of [[-3.5, 1.5, false], [0, 1.5, true], [3.5, 1.5, false]] as const) {
    const part = rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 0.4, 3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, lava ? -0.1 : 0, 0],
      userData: lava ? 'lava' : 'ground',
    });
    stage.view(world, part, { color: lava ? 0xff5a2a : 0xc7cbd4 });
  }
  // The slope that sends balls into the lava.
  const ramp = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2, 0.2, 3] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-5.5, 1.7, 0],
    quaternion: [0, 0, -0.2, 0.98],
  });
  stage.view(world, ramp, { color: 0x8a8f9c });

  // Never remove inside a callback: remember the ids, remove after updateWorld has returned.
  const doomed = new Set<number>();
  let burned = 0;
  const listener: Listener = {
    onContactAdded: (a, b) => {
      if (a.userData === 'lava' && b.motionType === MotionType.DYNAMIC) doomed.add(b.id);
      if (b.userData === 'lava' && a.motionType === MotionType.DYNAMIC) doomed.add(a.id);
    },
  };

  const ball = sphere.create({ radius: 0.4 });
  let saved = 0;
  stage.every(stage.preview ? 500 : 420, () => {
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-5.8 + Math.random(), 4, (Math.random() - 0.5) * 3],
      restitution: 0.3,
      linearDamping: 0,
    });
    rigidBody.setLinearVelocity(world, b, [2 + Math.random() * 3, 0, 0]);
    stage.view(world, b);
    stage.after(9000, () => {
      const old = rigidBody.get(world, b.id);
      if (old) {
        rigidBody.remove(world, old);
        saved++;
      }
    });
  });

  stage.tick((dt) => {
    updateWorld(world, listener, dt);
    for (const id of doomed) {
      const body = rigidBody.get(world, id);
      if (body) {
        rigidBody.remove(world, body);
        burned++;
      }
    }
    doomed.clear();
    stage.say(`${burned} bodies removed after touching lava${saved ? `, ${saved} timed out` : ''}`);
  });
  return stage.dispose;
};

export default mount;
