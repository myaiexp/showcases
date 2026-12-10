// One bouncy ball over four pads with different restitution combine modes
import { box, MaterialCombineMode, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 13], target: [0, 3.5, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  // Ball restitution 0.9, pad restitution 0.1. When the two bodies name different modes, crashcat
  // uses the higher-priority one (MAX, then MIN, GEOMETRIC_MEAN, MULTIPLY, AVERAGE), so the ball
  // asks for AVERAGE and each pad's own mode decides the result: 0.5, 0.3, 0.1 and 0.9.
  const pads = [
    { mode: MaterialCombineMode.AVERAGE, label: 'AVERAGE', color: 0x6c8cff },
    { mode: MaterialCombineMode.GEOMETRIC_MEAN, label: 'GEOMETRIC_MEAN', color: 0x7bd88f },
    { mode: MaterialCombineMode.MIN, label: 'MIN', color: 0xffb347 },
    { mode: MaterialCombineMode.MAX, label: 'MAX', color: 0xff6b6b },
  ];
  const x = (i: number): number => -4.5 + i * 3;

  const ground = rigidBody.create(world, {
    shape: box.create({ halfExtents: [7, 0.3, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.3, 0],
    restitution: 0,
  });
  stage.view(world, ground, { color: 0xc7cbd4 });

  const ids = pads.map((p, i) => {
    const pad = rigidBody.create(world, {
      shape: box.create({ halfExtents: [1.2, 0.15, 1.2] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x(i), 0.15, 0],
      restitution: 0.1,
      restitutionCombineMode: p.mode,
    });
    stage.view(world, pad, { color: p.color });
    const ball = rigidBody.create(world, {
      shape: sphere.create({ radius: 0.5 }),
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [x(i), 8, 0],
      restitution: 0.9,
      restitutionCombineMode: MaterialCombineMode.AVERAGE,
      linearDamping: 0,
    });
    stage.view(world, ball, { color: p.color });
    return ball.id;
  });

  stage.every(7000, () =>
    ids.forEach((id, i) => {
      const b = rigidBody.get(world, id)!;
      rigidBody.setTransform(world, b, [x(i), 8, 0], quat.create(), true);
      rigidBody.setLinearVelocity(world, b, [0, 0, 0]);
    }),
  );

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(stage.preview ? 'AVG · GEO · MIN · MAX' : pads.map((p) => p.label).join('   '));
  return stage.dispose;
};

export default mount;
