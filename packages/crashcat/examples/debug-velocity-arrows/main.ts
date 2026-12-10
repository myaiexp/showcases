// Debug renderer velocity arrows: linear and angular velocity of every body
import { box, capsule, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 11], target: [0, 1.5, 0], spin: 0, hint: 'Toggle the arrows; they scale with the speed.' });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.bodies.showLinearVelocity = true;
  options.bodies.showAngularVelocity = true;
  const debug = stage.debug(debugRenderer.init(options));

  const floor = rigidBody.create(world, {
    shape: box.create({ halfExtents: [8, 0.5, 5] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
    restitution: 0.5,
  });
  void floor;
  for (const x of [-8.5, 8.5]) {
    rigidBody.create(world, {
      shape: box.create({ halfExtents: [0.5, 2, 5] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 1.5, 0],
      restitution: 0.8,
    });
  }

  const shapes = [box.create({ halfExtents: [0.45, 0.45, 0.45] }), sphere.create({ radius: 0.5 }), capsule.create({ halfHeightOfCylinder: 0.4, radius: 0.3 })];
  const bodies: number[] = [];
  const launch = (): void => {
    for (const id of bodies.splice(0)) {
      const b = rigidBody.get(world, id);
      if (b) rigidBody.remove(world, b);
    }
    for (let i = 0; i < 6; i++) {
      const body = rigidBody.create(world, {
        shape: shapes[i % 3]!,
        motionType: MotionType.DYNAMIC,
        objectLayer: MOVING,
        position: [-5 + i * 2, 1.5 + (i % 2), (i - 2.5) * 0.6],
        quaternion: randomQuat(quat.create()),
        restitution: 0.7,
        linearDamping: 0,
        angularDamping: 0,
      });
      rigidBody.setLinearVelocity(world, body, [(i % 2 ? -1 : 1) * 4, 4 + i, (i % 3) - 1]);
      rigidBody.setAngularVelocity(world, body, [3 - i, i, 2]);
      bodies.push(body.id);
    }
  };
  launch();
  stage.every(5000, launch);

  const linear = stage.toggle('linear velocity', { checked: true, onChange: (v) => { debug.options.bodies.showLinearVelocity = v; } });
  const angular = stage.toggle('angular velocity', { checked: true, onChange: (v) => { debug.options.bodies.showAngularVelocity = v; } });
  stage.every(2500, () => {
    if (!stage.preview) return;
    debug.options.bodies.showAngularVelocity = !debug.options.bodies.showAngularVelocity;
    angular?.set(debug.options.bodies.showAngularVelocity);
    linear?.set(debug.options.bodies.showLinearVelocity);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    stage.say(`linear ${debug.options.bodies.showLinearVelocity ? 'on' : 'off'}, angular ${debug.options.bodies.showAngularVelocity ? 'on' : 'off'}`);
  });
  return stage.dispose;
};

export default mount;
