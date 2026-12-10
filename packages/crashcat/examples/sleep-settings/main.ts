// Sleep settings: how long a body must be still, and how still
// before it sleeps
import { box, MotionType, rigidBody, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 6, 9], target: [0, 1, 0], hint: 'Awake bodies are orange, sleeping ones blue. Drag to orbit.' });
  const { world, MOVING, STATIC } = quickWorld();
  const ground = rigidBody.create(world, { shape: box.create({ halfExtents: [5, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  stage.view(world, ground, { color: 0xd9d4c7 });

  const crate = box.create({ halfExtents: [0.3, 0.3, 0.3] });
  const views: View[] = [];
  for (let i = 0; i < (stage.preview ? 24 : 40); i++) {
    const body = rigidBody.create(world, { shape: crate, motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [0, 0, 0] });
    views.push(stage.view(world, body));
  }
  const drop = (): void => {
    views.forEach((v, i) => {
      const body = rigidBody.get(world, v.id)!;
      rigidBody.setTransform(world, body, [(Math.random() - 0.5) * 3, 2 + i * 0.35, (Math.random() - 0.5) * 3], randomQuat(quat.create()), true);
      rigidBody.setLinearVelocity(world, body, [0, 0, 0]);
    });
  };
  drop();
  stage.every(9000, drop);

  // Both live in world.settings.sleeping and are read every step.
  stage.slider('timeBeforeSleep', {
    min: 0.1,
    max: 4,
    step: 0.1,
    value: world.settings.sleeping.timeBeforeSleep,
    format: (v) => `${v.toFixed(1)} s`,
    onInput: (v) => (world.settings.sleeping.timeBeforeSleep = v),
  });
  stage.slider('pointVelocitySleepThreshold', {
    min: 0.005,
    max: 0.5,
    step: 0.005,
    value: world.settings.sleeping.pointVelocitySleepThreshold,
    format: (v) => `${v.toFixed(3)} m/s`,
    onInput: (v) => (world.settings.sleeping.pointVelocitySleepThreshold = v),
  });
  stage.toggle('allowSleeping', { checked: true, onChange: (v) => (world.settings.sleeping.allowSleeping = v) });
  if (stage.preview) stage.every(9000, (i) => (world.settings.sleeping.timeBeforeSleep = i % 2 ? 0.5 : 2.5));

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let asleep = 0;
    for (const v of views) {
      const sleeping = rigidBody.get(world, v.id)!.sleeping;
      if (sleeping) asleep++;
      v.material.color.set(sleeping ? 0x4d7cff : 0xffa94d);
    }
    stage.say(`${asleep} of ${views.length} asleep; timeBeforeSleep ${world.settings.sleeping.timeBeforeSleep.toFixed(1)} s`);
  });
  return stage.dispose;
};

export default mount;
