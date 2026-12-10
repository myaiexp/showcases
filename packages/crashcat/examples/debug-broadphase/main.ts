// Debug renderer broadphase: the dynamic bounding volume tree's leaf and non-leaf boxes
import { box, MotionType, rigidBody, sphere, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 7, 12], target: [0, 2, 0], spin: 0.1 });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.broadphaseDbvt.enabled = true;
  const debug = stage.debug(debugRenderer.init(options));

  rigidBody.create(world, { shape: box.create({ halfExtents: [7, 0.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, -0.5, 0] });
  for (const x of [-7, 7]) {
    rigidBody.create(world, { shape: box.create({ halfExtents: [0.4, 1.5, 5] }), motionType: MotionType.STATIC, objectLayer: STATIC, position: [x, 1, 0] });
  }

  const crate = box.create({ halfExtents: [0.45, 0.45, 0.45] });
  const ball = sphere.create({ radius: 0.5 });
  const ids: number[] = [];
  let n = 0;
  stage.every(350, () => {
    if (ids.length >= 22) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
    const body = rigidBody.create(world, {
      shape: n++ % 3 === 0 ? ball : crate,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 11, 5 + Math.random() * 2, (Math.random() - 0.5) * 6],
      restitution: 0.4,
    });
    ids.push(body.id);
  });

  const leaves = stage.toggle('leaf nodes', { checked: true, onChange: (v) => { debug.options.broadphaseDbvt.showLeafNodes = v; } });
  const inner = stage.toggle('non-leaf nodes', { checked: true, onChange: (v) => { debug.options.broadphaseDbvt.showNonLeafNodes = v; } });
  let k = 0;
  stage.every(2500, () => {
    if (!stage.preview) return;
    k++;
    debug.options.broadphaseDbvt.showLeafNodes = k % 3 !== 2;
    debug.options.broadphaseDbvt.showNonLeafNodes = k % 3 !== 1;
    leaves?.set(debug.options.broadphaseDbvt.showLeafNodes);
    inner?.set(debug.options.broadphaseDbvt.showNonLeafNodes);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    const o = debug.options.broadphaseDbvt;
    stage.say(`showLeafNodes ${o.showLeafNodes}, showNonLeafNodes ${o.showNonLeafNodes}`);
  });
  return stage.dispose;
};

export default mount;
