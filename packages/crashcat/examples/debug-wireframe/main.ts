// Debug renderer wireframe: solid collision shapes, or just their edges
import { box, capsule, compound, convexHull, cylinder, MotionType, rigidBody, type Shape, sphere, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 6, 9], target: [0, 1, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, {
    shape: box.create({ halfExtents: [6, 0.5, 6] }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, -0.5, 0],
  });
  for (const [x, z, hx, hz] of [[-6, 0, 0.3, 6], [6, 0, 0.3, 6], [0, -6, 6, 0.3], [0, 6, 6, 0.3]] as const) {
    rigidBody.create(world, {
      shape: box.create({ halfExtents: [hx, 1, hz] }),
      motionType: MotionType.STATIC,
      objectLayer: STATIC,
      position: [x, 1, z],
    });
  }

  const shapes: Shape[] = [
    box.create({ halfExtents: [0.5, 0.4, 0.6] }),
    sphere.create({ radius: 0.55 }),
    capsule.create({ halfHeightOfCylinder: 0.4, radius: 0.3 }),
    cylinder.create({ halfHeight: 0.4, radius: 0.5 }),
    convexHull.create({ positions: [0, 0.7, 0, 0.6, 0, 0, -0.6, 0, 0, 0, 0, 0.6, 0, 0, -0.6, 0, -0.7, 0] }),
    compound.create({
      children: [
        { position: [0, 0, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [0.7, 0.15, 0.15] }) },
        { position: [0, 0, 0], quaternion: quat.create(), shape: box.create({ halfExtents: [0.15, 0.55, 0.15] }) },
      ],
    }),
  ];
  const ids: number[] = [];
  let count = 0;
  stage.every(400, () => {
    if (ids.length >= 14) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
    const body = rigidBody.create(world, {
      shape: shapes[count++ % shapes.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 6, 5, (Math.random() - 0.5) * 6],
      quaternion: randomQuat(quat.create()),
      restitution: 0.2,
    });
    ids.push(body.id);
  });

  const toggle = stage.toggle('wireframe', { checked: false, onChange: (v) => { debug.options.bodies.wireframe = v; } });
  stage.every(3000, () => {
    if (!stage.preview) return;
    debug.options.bodies.wireframe = !debug.options.bodies.wireframe;
    toggle?.set(debug.options.bodies.wireframe);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    stage.say(debug.options.bodies.wireframe ? 'wireframe: true' : 'wireframe: false');
  });
  return stage.dispose;
};

export default mount;
