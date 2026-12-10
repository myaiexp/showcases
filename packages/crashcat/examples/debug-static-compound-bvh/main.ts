// Debug renderer static compound BVH: the tree over the children of a staticCompound shape
import { box, MotionType, rigidBody, sphere, staticCompound, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import { quat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 4, 12], target: [0, 1.8, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.staticCompoundBvh.enabled = true;
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, { shape: box.create({ halfExtents: [9, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });

  // A crenellated wall of 40 bricks as one static compound shape.
  const brick = box.create({ halfExtents: [0.5, 0.25, 0.4] });
  const children = [];
  for (let row = 0; row < 8; row++) {
    for (let i = 0; i < 6; i++) {
      if (row === 7 && i % 2 === 1) continue; // gaps for crenellations
      children.push({ position: [(i - 2.5) * 1.02 + (row % 2) * 0.5, 0.25 + row * 0.5, 0] as [number, number, number], quaternion: quat.create(), shape: brick });
    }
  }
  rigidBody.create(world, {
    shape: staticCompound.create({ children }),
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    position: [0, 0, 0],
  });

  const ball = sphere.create({ radius: 0.4 });
  stage.every(1400, () => {
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 5, 2 + Math.random() * 2, 5],
      restitution: 0.4,
    });
    rigidBody.setLinearVelocity(world, body, [0, 2, -9]);
    stage.after(4000, () => rigidBody.remove(world, body));
  });

  const leaves = stage.toggle('leaf nodes', { checked: true, onChange: (v) => { debug.options.staticCompoundBvh.showLeafNodes = v; } });
  const inner = stage.toggle('non-leaf nodes', { checked: true, onChange: (v) => { debug.options.staticCompoundBvh.showNonLeafNodes = v; } });
  let k = 0;
  stage.every(2500, () => {
    if (!stage.preview) return;
    k++;
    debug.options.staticCompoundBvh.showLeafNodes = k % 3 !== 2;
    debug.options.staticCompoundBvh.showNonLeafNodes = k % 3 !== 1;
    leaves?.set(debug.options.staticCompoundBvh.showLeafNodes);
    inner?.set(debug.options.staticCompoundBvh.showNonLeafNodes);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    const o = debug.options.staticCompoundBvh;
    stage.say(`showLeafNodes ${o.showLeafNodes}, showNonLeafNodes ${o.showNonLeafNodes}`);
  });
  return stage.dispose;
};

export default mount;
