// The same platform path by moveKinematic and by setTransform
// only one carries its load
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 11], target: [0, 0.8, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const lanes = [-2.6, 2.6];
  const make = (z: number, color: number): { platform: number; crate: number } => {
    const platform = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.8, 0.2, 1.3] }),
      motionType: MotionType.KINEMATIC,
      objectLayer: MOVING,
      position: [0, 0.2, z],
      friction: 1,
    });
    const crate = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 0.5, 0.5] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [0, 0.9, z],
      friction: 1,
    });
    stage.view(world, platform, { color: 0x8a8f9c });
    stage.view(world, crate, { color });
    return { platform: platform.id, crate: crate.id };
  };
  const smooth = make(lanes[0]!, 0x7bd88f);
  const teleport = make(lanes[1]!, 0xff6b6b);

  const target = vec3.create();
  const q = quat.create();
  let since = 0;
  stage.tick((dt, t) => {
    since += dt;
    const x = Math.sin(t * 1.3) * 3;
    vec3.set(target, x, 0.2, lanes[0]!);
    rigidBody.moveKinematic(rigidBody.get(world, smooth.platform)!, target, q, dt);
    // The same path, but the platform is just placed there: it has no velocity to pass on.
    rigidBody.setTransform(world, rigidBody.get(world, teleport.platform)!, [x, 0.2, lanes[1]!], q, true);
    updateWorld(world, undefined, dt);
    if (since > 9) {
      since = 0;
      for (const [pair, z] of [[smooth, lanes[0]!], [teleport, lanes[1]!]] as const) {
        const c = rigidBody.get(world, pair.crate)!;
        rigidBody.setTransform(world, c, [x, 0.9, z], q, true);
        rigidBody.setLinearVelocity(world, c, [0, 0, 0]);
      }
    }
  });
  stage.say(stage.preview ? 'moveKinematic  |  setTransform' : 'moveKinematic carries the crate   |   setTransform leaves it behind');
  return stage.dispose;
};

export default mount;
