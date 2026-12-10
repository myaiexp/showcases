// Three capsules take the same shove: free, no rotation, and rotation about y only
import { box, capsule, dof, DOF_TRANSLATION_ONLY, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4.5, 9], target: [0, 1, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 4.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.6,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const shape = capsule.create({ halfHeightOfCylinder: 0.7, radius: 0.45 });
  const modes = [
    { z: -3, dof: undefined, color: 0xff6b6b }, // all six degrees of freedom (the default)
    { z: 0, dof: DOF_TRANSLATION_ONLY, color: 0x7bd88f }, // x, y, z translation only
    { z: 3, dof: dof(true, true, true, false, true, false), color: 0x6c8cff }, // spin about y only
  ];
  const ids = modes.map((m) => {
    const body = rigidBody.create(world, {
      shape,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [-3, 1.15, m.z],
      allowedDegreesOfFreedom: m.dof,
      friction: 0.6,
    });
    stage.view(world, body, { color: m.color });
    return body.id;
  });

  const shove = (): void => {
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [-3, 1.15, modes[i]!.z], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
      rigidBody.setAngularVelocity(world, b, [0, 0, 0]);
      // A hit high on the capsule tips a free body over.
      rigidBody.addImpulseAtPosition(world, b, [18, 0, 0], [-3, 1.8, modes[i]!.z]);
    });
  };
  shove();
  stage.every(3500, shove);

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'free | translation only | spin y' : 'all six   |   DOF_TRANSLATION_ONLY   |   dof(…) rotation about y only');
  return stage.dispose;
};

export default mount;
