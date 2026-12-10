// A heap settles; bodies turn grey as body.sleeping becomes true
import * as THREE from 'three';
import { box, MotionType, rigidBody, type RigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage, type View } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [6, 5, 8], target: [0, 1, 0], hint: 'Poke wakes a random body with an impulse; the slider sets how long a body must rest first.' });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [4, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    friction: 0.8,
  });
  stage.view(world, floor, { color: 0xc7cbd4 });

  const AWAKE = new THREE.Color(0xffb347);
  const ASLEEP = new THREE.Color(0x4f5a73);
  const INSOMNIAC = new THREE.Color(0xff3b6b);
  const live: { id: number; view: View; insomniac: boolean }[] = [];

  const heap = (): void => {
    for (const l of live.splice(0)) {
      const b = rigidBody.get(world, l.id);
      if (b) rigidBody.remove(world, b);
    }
    for (let i = 0; i < (stage.preview ? 14 : 22); i++) {
      const insomniac = i === 3;
      const body = rigidBody.create(world, {
        shape: i % 3 === 0 ? sphere.create({ radius: 0.45 }) : box.create({ halfExtents: [0.45, 0.45, 0.45] }),
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [(Math.random() - 0.5) * 3, 2 + i * 0.55, (Math.random() - 0.5) * 3],
        friction: 0.8,
        allowSleeping: !insomniac, // one body that never sleeps
      });
      live.push({ id: body.id, view: stage.view(world, body), insomniac });
    }
  };
  heap();
  stage.every(stage.preview ? 7000 : 12000, heap);

  stage.button('Poke', () => {
    const l = live[Math.floor(Math.random() * live.length)];
    const b = l && rigidBody.get(world, l.id);
    if (b) rigidBody.addImpulse(world, b, [0, 40 * (1 / b.motionProperties.invMass) * 0.01, 0]); // impulses wake the body
  });
  stage.slider('timeBeforeSleep (s)', {
    min: 0.1,
    max: 3,
    step: 0.1,
    value: world.settings.sleeping.timeBeforeSleep,
    onInput: (v) => (world.settings.sleeping.timeBeforeSleep = v),
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    let asleep = 0;
    for (const l of live) {
      const b: RigidBody | undefined = rigidBody.get(world, l.id);
      if (!b) continue;
      if (b.sleeping) asleep++;
      l.view.material.color.copy(l.insomniac ? INSOMNIAC : b.sleeping ? ASLEEP : AWAKE);
    }
    stage.say(`${asleep} of ${live.length} asleep${stage.preview ? '' : ' (the red one never sleeps)'}`);
  });
  return stage.dispose;
};

export default mount;
