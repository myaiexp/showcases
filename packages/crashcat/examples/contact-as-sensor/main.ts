// settings.isSensor lets green balls through a gate
// that red balls still bounce off
import { box, type Listener, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [5, 5, 9], target: [0, 2.2, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [4, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  stage.view(world, floor, { color: 0xc7cbd4 });
  const gate = rigidBody.create(world, {
    shape: box.create({ halfExtents: [2.5, 0.15, 2.5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 3, 0],
  });
  stage.view(world, gate, { color: 0x8a8f9c, opacity: 0.85 });

  // The pair collides normally in the narrowphase; this contact is then turned into a sensor
  // contact: it is reported, but no impulse is applied.
  const listener: Listener = {
    onContactAdded: (a, b, _manifold, settings) => {
      const other = a.id === gate.id ? b : a;
      if (other.userData === 'ghost') settings.isSensor = true;
    },
    onContactPersisted: (a, b, _manifold, settings) => {
      const other = a.id === gate.id ? b : a;
      if (other.userData === 'ghost') settings.isSensor = true;
    },
  };

  const ball = sphere.create({ radius: 0.4 });
  let n = 0;
  stage.every(stage.preview ? 450 : 380, () => {
    const ghost = n++ % 2 === 0;
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 3.5, 7, (Math.random() - 0.5) * 3.5],
      restitution: 0.5,
      userData: ghost ? 'ghost' : 'solid',
    });
    stage.view(world, b, { color: ghost ? 0x7bd88f : 0xff6b6b });
    stage.after(5500, () => {
      const old = rigidBody.get(world, b.id);
      if (old) rigidBody.remove(world, old);
    });
  });

  stage.tick((dt) => updateWorld(world, listener, dt));
  stage.say(stage.preview ? 'green: isSensor, red: solid' : 'green balls: the listener sets isSensor on their contacts with the gate; red balls land on it');
  return stage.dispose;
};

export default mount;
