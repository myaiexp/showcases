// Debug renderer contacts: contact points and contact constraints
// of a settling heap
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 5, 7], target: [0, 1, 0], spin: 0.1, hint: 'Contact points and contact constraints can be shown separately.' });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.contacts.enabled = true;
  options.contactConstraints.enabled = true;
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 4] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });

  const crate = box.create({ halfExtents: [0.5, 0.5, 0.5] });
  const ball = sphere.create({ radius: 0.45 });
  const ids: number[] = [];
  const build = (): void => {
    for (const id of ids.splice(0)) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3 - y; x++) {
        const b = rigidBody.create(world, {
          shape: crate,
          motionType: MotionType.DYNAMIC,
          objectLayer: MOVING,
          position: [(x - (2 - y) / 2) * 1.05, 0.5 + y * 1.1 + 0.5, 0],
          friction: 0.6,
        });
        ids.push(b.id);
      }
    }
    const b = rigidBody.create(world, { shape: ball, motionType: MotionType.DYNAMIC, objectLayer: MOVING, position: [2.6, 4, 0.2], restitution: 0.2 });
    ids.push(b.id);
  };
  build();
  stage.every(6000, build);

  const points = stage.toggle('contacts', { checked: true, onChange: (v) => { debug.options.contacts.enabled = v; } });
  const constraints = stage.toggle('contact constraints', { checked: true, onChange: (v) => { debug.options.contactConstraints.enabled = v; } });
  let n = 0;
  stage.every(2000, () => {
    if (!stage.preview) return;
    n++;
    debug.options.contacts.enabled = n % 3 !== 2;
    debug.options.contactConstraints.enabled = n % 3 !== 1;
    points?.set(debug.options.contacts.enabled);
    constraints?.set(debug.options.contactConstraints.enabled);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    stage.say(`contacts ${debug.options.contacts.enabled ? 'on' : 'off'}, contact constraints ${debug.options.contactConstraints.enabled ? 'on' : 'off'}`);
  });
  return stage.dispose;
};

export default mount;
