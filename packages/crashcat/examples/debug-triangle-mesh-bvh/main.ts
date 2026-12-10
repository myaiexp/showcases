// Debug renderer triangle mesh BVH: the tree crashcat builds over a terrain's triangles
import { MotionType, rigidBody, sphere, triangleMesh, updateWorld } from 'crashcat';
import { debugRenderer } from 'crashcat/three';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 11, 12], target: [0, 0, 0], spin: 0.12 });
  const { world, MOVING, STATIC } = quickWorld();

  const options = debugRenderer.createDefaultOptions();
  options.triangleMeshBvh.enabled = true;
  const debug = stage.debug(debugRenderer.init(options));

  // A 14 x 14 grid of vertices with rolling hills.
  const n = 14;
  const size = 12;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = (i / (n - 1) - 0.5) * size;
      const z = (j / (n - 1) - 0.5) * size;
      positions.push(x, 0.7 * Math.sin(x * 0.8) * Math.cos(z * 0.7), z);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j;
      indices.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  }
  const terrain = triangleMesh.create({ positions, indices });
  rigidBody.create(world, { shape: terrain, motionType: MotionType.STATIC, objectLayer: STATIC, position: [0, 0, 0] });

  const ball = sphere.create({ radius: 0.35 });
  stage.every(600, () => {
    const body = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 8, 4, (Math.random() - 0.5) * 8],
      restitution: 0.3,
    });
    stage.after(5000, () => rigidBody.remove(world, body));
  });

  const leaves = stage.toggle('leaf nodes', { checked: true, onChange: (v) => { debug.options.triangleMeshBvh.showLeafNodes = v; } });
  const inner = stage.toggle('non-leaf nodes', { checked: true, onChange: (v) => { debug.options.triangleMeshBvh.showNonLeafNodes = v; } });
  let k = 0;
  stage.every(2500, () => {
    if (!stage.preview) return;
    k++;
    debug.options.triangleMeshBvh.showLeafNodes = k % 3 !== 2;
    debug.options.triangleMeshBvh.showNonLeafNodes = k % 3 !== 1;
    leaves?.set(debug.options.triangleMeshBvh.showLeafNodes);
    inner?.set(debug.options.triangleMeshBvh.showNonLeafNodes);
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    debugRenderer.update(debug, world);
    const o = debug.options.triangleMeshBvh;
    stage.say(`showLeafNodes ${o.showLeafNodes}, showNonLeafNodes ${o.showNonLeafNodes}`);
  });
  return stage.dispose;
};

export default mount;
