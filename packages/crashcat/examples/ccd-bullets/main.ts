// Fast bullets vs a thin wall: DISCRETE ones tunnel through
// LINEAR_CAST ones stop
import { box, MotionQuality, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [2, 3.5, 7.5], target: [0, 1.2, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [9, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // One thin wall per lane: 4 cm thick, a bullet moves 0.67 m per step at 40 m/s.
  const lanes = [
    { z: -2, quality: MotionQuality.DISCRETE, color: 0xff6b6b },
    { z: 2, quality: MotionQuality.LINEAR_CAST, color: 0x7bd88f },
  ];
  for (const lane of lanes) {
    const wall = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.02, 1.5, 1.4] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [0, 1.5, lane.z],
    });
    stage.view(world, wall, { color: 0xe6e9ef, opacity: 0.75 });
  }

  const bullet = sphere.create({ radius: 0.2 });
  const fire = (): void => {
    for (const lane of lanes) {
      const body = rigidBody.create(world, {
        shape: bullet,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [-7, 1.4, lane.z],
        motionQuality: lane.quality,
        gravityFactor: 0,
        linearDamping: 0,
        restitution: 0.1,
      });
      rigidBody.setLinearVelocity(world, body, [40, 0, 0]);
      stage.view(world, body, { color: lane.color });
      stage.after(2200, () => {
        const b = rigidBody.get(world, body.id);
        if (b) rigidBody.remove(world, b);
      });
    }
  };
  fire();
  stage.every(2000, fire);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'DISCRETE | LINEAR_CAST' : 'red: MotionQuality.DISCRETE   |   green: MotionQuality.LINEAR_CAST');
  return stage.dispose;
};

export default mount;
