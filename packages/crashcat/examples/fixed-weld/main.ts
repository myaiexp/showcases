// Fixed constraint: a weld that breaks when the impulse it carries gets too large
import {
  box,
  fixedConstraint,
  type FixedConstraint,
  MotionType,
  rigidBody,
  sphere,
  updateWorld,
} from 'crashcat';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const BREAK_AT = 5500; // limit on the weld's total lambda (impulse per step), found by trying drops

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 6, 10], target: [1.5, 4, 0], spin: 0 });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xb9bec9 });
  const wall = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.5, 3.5, 2] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [-0.5, 3.5, 0],
  });
  stage.view(world, wall, { color: 0x8a8f9c });
  const plank = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.5, 0.2, 0.6] }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [1.5, 5, 0],
  });
  const view = stage.view(world, plank, { color: 0xffb347 });

  // The weld: autoDetectPoint picks the attachment point from the two bodies' positions.
  let weld: FixedConstraint | null = null;
  const solder = (): void => {
    rigidBody.setTransform(world, plank, [1.5, 5, 0], [0, 0, 0, 1], true);
    rigidBody.setLinearVelocity(world, plank, [0, 0, 0]);
    rigidBody.setAngularVelocity(world, plank, [0, 0, 0]);
    weld = fixedConstraint.create(world, { bodyIdA: wall.id, bodyIdB: plank.id, autoDetectPoint: true });
  };
  solder();

  const ball = sphere.create({ radius: 0.4 });
  let drop = 0;
  const throwBall = (): void => {
    if (!weld) return;
    const height = drop++ % 3 === 2 ? 14 : 7; // two light drops, then a heavy one
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [2.6, height, 0],
    });
    stage.view(world, body, { color: height > 10 ? 0xff6b6b : 0x6c8cff });
    stage.after(2800, () => rigidBody.remove(world, body));
  };
  stage.every(3000, throwBall);
  stage.after(500, throwBall);

  const out: [number, number, number] = [0, 0, 0];
  const calm = new THREE.Color(0xffb347);
  const hot = new THREE.Color(0xff2a2a);
  let brokeAt = 0;
  stage.tick((dt, t) => {
    updateWorld(world, undefined, dt);
    if (weld) {
      const position = Math.hypot(...fixedConstraint.getTotalLambdaPosition(out, weld));
      const rotation = Math.hypot(...fixedConstraint.getTotalLambdaRotation(out, weld));
      const load = position + rotation;
      view.material.color.copy(calm).lerp(hot, Math.min(1, load / BREAK_AT));
      stage.say(`weld load ${load.toFixed(0)} of ${BREAK_AT}`);
      if (load > BREAK_AT) {
        fixedConstraint.remove(world, weld);
        weld = null;
        brokeAt = t;
        stage.say('weld broke: removed the constraint');
      }
    } else if (t - brokeAt > 2.2) {
      solder();
    }
  });
  return stage.dispose;
};

export default mount;
