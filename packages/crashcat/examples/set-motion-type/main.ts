// setMotionType: a box is grabbed (kinematic), dropped (dynamic)
// and then frozen (static)
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { quat, vec3 } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 4.5, 8], target: [0, 1.8, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [5, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const crate = rigidBody.create(world, {
    shape: box.create({ halfExtents: [0.7, 0.7, 0.7] }),
    motionType: MotionType.DYNAMIC,
    objectLayer: MOVING,
    position: [0, 0.7, 0],
  });
  const view = stage.view(world, crate, { color: 0x4dd0e1 });
  const marble = sphere.create({ radius: 0.35 });

  const STEPS = [
    { type: MotionType.DYNAMIC, color: 0x4dd0e1, label: 'DYNAMIC: resting on the floor', time: 1.2 },
    { type: MotionType.KINEMATIC, color: 0xffb347, label: 'KINEMATIC: grabbed and carried up', time: 2 },
    { type: MotionType.DYNAMIC, color: 0x4dd0e1, label: 'DYNAMIC: dropped', time: 1.6 },
    { type: MotionType.STATIC, color: 0x8a8f9c, label: 'STATIC: frozen in place; marbles bounce off', time: 3.2 },
  ];
  let step = -1;
  let clock = 0;
  const target = vec3.create();
  const q = quat.create();
  const enter = (i: number): void => {
    step = i;
    clock = 0;
    const s = STEPS[i]!;
    // The last argument wakes the body when it becomes dynamic or kinematic.
    rigidBody.setMotionType(world, crate, s.type, true);
    view.material.color.set(s.color);
    if (i === 0) {
      rigidBody.setTransform(world, crate, [0, 0.7, 0], q, true);
      rigidBody.setLinearVelocity(world, crate, [0, 0, 0]);
    }
    if (i === 3) {
      for (let k = 0; k < 4; k++) {
        const m = rigidBody.create(world, {
          shape: marble,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [(k - 1.5) * 0.35, 5 + k * 0.8, 0.1],
          restitution: 0.5,
        });
        stage.view(world, m);
        stage.after(3000, () => {
          const b = rigidBody.get(world, m.id);
          if (b) rigidBody.remove(world, b);
        });
      }
    }
  };
  enter(0);

  stage.tick((dt) => {
    clock += dt;
    const s = STEPS[step]!;
    if (step === 1) {
      vec3.set(target, 0, 0.7 + (clock / s.time) * 2.8, 0);
      rigidBody.moveKinematic(crate, target, q, dt);
    }
    if (clock > s.time) enter((step + 1) % STEPS.length);
    updateWorld(world, undefined, dt);
    stage.say(STEPS[step]!.label);
  });
  return stage.dispose;
};

export default mount;
