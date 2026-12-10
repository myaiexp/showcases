// Hinge limits: the same angle range as a hard stop and as a soft spring
import {
  box,
  ConstraintSpace,
  hingeConstraint,
  MotionType,
  rigidBody,
  SpringMode,
  updateWorld,
} from 'crashcat';
import type { Mount } from '@/types.ts';
import { segment } from '../../shared/marks.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 3.5, 10], target: [0, 3.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });

  const limit = Math.PI / 4;
  const flaps = [
    { x: -3, color: 0xff6b6b, soft: false },
    { x: 3, color: 0x7bd88f, soft: true },
  ].map((f) => {
    const top = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.6, 0.2, 0.3] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [f.x, 6, 0],
    collisionGroups: 0, // the stand overlaps the moving body, so it takes no part in collisions
    });
    stage.view(world, top, { color: 0x8a8f9c });
    const flap = rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.25, 1.5, 0.25] }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [f.x, 4.5, 0],
      linearDamping: 0,
      angularDamping: 0.1,
    });
    stage.view(world, flap, { color: f.color });
    // Created while hanging straight down: angle 0 is this pose, the limits are relative to it.
    const hinge = hingeConstraint.create(world, {
      bodyIdA: top.id,
      bodyIdB: flap.id,
      pointA: [f.x, 6, 0],
      pointB: [f.x, 6, 0],
      hingeAxisA: [0, 0, 1],
      hingeAxisB: [0, 0, 1],
      normalAxisA: [1, 0, 0],
      normalAxisB: [1, 0, 0],
      space: ConstraintSpace.WORLD,
      limitsMin: -limit,
      limitsMax: limit,
      limitsSpringSettings: f.soft ? { mode: SpringMode.FREQUENCY_AND_DAMPING, frequencyOrStiffness: 3, damping: 0.3 } : undefined,
    });
    // Two lines mark the limits.
    const marks = [-limit, limit].map((a) => {
      const m = segment(stage, 0xf4f1ea, 0.02);
      m.set([f.x, 6, 0], [f.x - Math.sin(a) * 3.2, 6 - Math.cos(a) * 3.2, 0]);
      return m;
    });
    void marks;
    return { hinge, flap, x: f.x };
  });

  const kick = (): void => {
    for (const f of flaps) rigidBody.setAngularVelocity(world, f.flap, [0, 0, Math.random() < 0.5 ? 5 : -5]);
  };
  stage.after(400, kick);
  stage.every(3500, kick);

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    const deg = flaps.map((f) => ((hingeConstraint.getCurrentAngle(f.hinge) * 180) / Math.PI).toFixed(0));
    stage.say(`hard: ${deg[0]} deg   soft: ${deg[1]} deg   (limits +-45)`);
  });
  return stage.dispose;
};

export default mount;
