// Boxes of mass 5, 50 and 500 kg take the same impulse
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 8.5], target: [0, 0.3, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  // One shape for all three. `mass` replaces the mass the density would give and scales the inertia to match.
  const shape = box.create({ halfExtents: [0.6, 0.6, 0.6] });
  const masses = [5, 50, 500];
  const lanes = [-2.8, 0, 2.8];
  const colors = [0x4dd0e1, 0x6c8cff, 0xb48cff];
  const ids = masses.map((mass, i) => {
    const body = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-5.5, 0.6, lanes[i]!],
      friction: 0,
      linearDamping: 0,
      mass,
    });
    stage.view(world, body, { color: colors[i] });
    return body.id;
  });

  const kick = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-5.5, 0.6, lanes[i]!], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
      rigidBody.addImpulse(world, b, [100, 0, 0]);
    });
  };
  kick();
  stage.every(3600, kick);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const read = ids.map((id) => (1 / rigidBody.get(world, id)!.motionProperties.invMass).toFixed(0));
    stage.say(stage.preview ? '5 kg   50 kg   500 kg' : `mass override ${read.join(' kg   ')} kg, impulse 100 N·s each`);
  });
  return stage.dispose;
};

export default mount;
