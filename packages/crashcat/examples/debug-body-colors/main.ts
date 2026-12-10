// Debug renderer body colours: instance, motion type, sleeping state and island
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const MODES = [
  { mode: debugRenderer.BodyColorMode.INSTANCE, label: 'INSTANCE: one colour per body' },
  { mode: debugRenderer.BodyColorMode.MOTION_TYPE, label: 'MOTION_TYPE: static, dynamic, kinematic' },
  { mode: debugRenderer.BodyColorMode.SLEEPING, label: 'SLEEPING: awake or asleep' },
  { mode: debugRenderer.BodyColorMode.ISLAND, label: 'ISLAND: touching bodies share a colour' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 13], target: [0, 1.5, 0], spin: 0.05, hint: 'The colour mode cycles on its own; pick one to hold it.' });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, {
    shape: box.create({ halfExtents: [10, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  const crate = box.create({ halfExtents: [0.5, 0.5, 0.5] });
  for (const x of [-5, 0]) {
    for (let y = 0; y < 3; y++) {
      for (let i = 0; i < 3 - y; i++) {
        rigidBody.create(world, {
          shape: crate,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [x + (i - (2 - y) / 2) * 1.05, 0.5 + y * 1.02, 0],
          friction: 0.6,
        });
      }
    }
  }
  const platform = rigidBody.create(world, {
    shape: box.create({ halfExtents: [1.5, 0.2, 1.5] }),
    motionType: MotionType.KINEMATIC,
    objectLayer: MOVING,
    position: [5, 0.6, 0],
  });

  // A ball rolls into the middle pile now and then, waking it and joining the piles' islands.
  const ball = sphere.create({ radius: 0.5 });
  stage.every(6000, () => {
    const b = rigidBody.create(world, { shape: ball, motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [-9, 0.6, 0.2] });
    rigidBody.setLinearVelocity(world, b, [9, 0, 0]);
    stage.after(5000, () => rigidBody.remove(world, b));
  });

  let held = false;
  let current = 0;
  const apply = (i: number): void => {
    current = i;
    debug.options.bodies.color = MODES[i]!.mode;
    stage.say(MODES[i]!.label);
  };
  apply(0);
  stage.select('colour mode', {
    options: MODES.map((m, i) => ({ value: i, label: m.label })),
    value: 0,
    onChange: (i) => { held = true; apply(i); },
  });
  stage.every(2800, () => { if (!held) apply((current + 1) % MODES.length); });

  stage.tick((dt, t) => {
    rigidBody.moveKinematic(platform, [5 + 2.5 * Math.sin(t * 0.7), 0.6, 0], [0, 0, 0, 1], dt);
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
  });
  return stage.dispose;
};

export default mount;
