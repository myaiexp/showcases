// The same terrain rebuilt with each BVH split strategy and leaf size
// with timings
import { MotionType, rigidBody, sphere, triangleMesh, triangleMeshBvh, updateWorld } from 'crashcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';
import { heightGrid } from './terrain.ts';

const { BvhSplitStrategy } = triangleMeshBvh;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [10, 8, 12], target: [0, 0.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  const { positions, indices } = heightGrid(stage.preview ? 40 : 64, 20, (x, z) => 1.2 * Math.sin(x * 0.5) * Math.cos(z * 0.4) + 0.3 * Math.sin(x * 1.3 + z));
  let strategy = BvhSplitStrategy.CENTER;
  let leaf = 8;
  let ground = -1;
  let readout = '';
  let brief = '';

  const build = (): void => {
    const old = rigidBody.get(world, ground);
    if (old) rigidBody.remove(world, old);
    const t0 = performance.now();
    const shape = triangleMesh.create({
      positions,
      indices,
      bvhSplitStrategy: strategy, // CENTER (default), AVERAGE or SAH
      bvhMaxLeafTris: leaf, // triangles per BVH leaf (default 8)
    });
    const ms = performance.now() - t0;
    const body = rigidBody.create(world, { shape, motionType: MotionType.STATIC, objectLayer: STATIC, friction: 0.5 });
    stage.view(world, body, { color: 0xc7cbd4 });
    ground = body.id;
    brief = `${BvhSplitStrategy[strategy]}/${leaf}: ${ms.toFixed(0)} ms`;
    readout = `${BvhSplitStrategy[strategy]}, ${leaf} tris per leaf: built in ${ms.toFixed(0)} ms, BVH ${shape.bvh.buffer.length} numbers`;
  };
  build();

  stage.select('split strategy', {
    options: [BvhSplitStrategy.CENTER, BvhSplitStrategy.AVERAGE, BvhSplitStrategy.SAH].map((v) => ({ value: v, label: BvhSplitStrategy[v]! })),
    value: strategy,
    onChange: (v) => ((strategy = v), build()),
  });
  stage.select('triangles per leaf', {
    options: [2, 8, 32].map((v) => ({ value: v, label: String(v) })),
    value: leaf,
    onChange: (v) => ((leaf = v), build()),
  });
  // The card steps through the combinations by itself.
  if (stage.preview) {
    const combos: [triangleMeshBvh.BvhSplitStrategy, number][] = [[0, 8], [1, 8], [2, 8], [2, 2], [0, 32]];
    let k = 0;
    stage.every(2500, () => {
      [strategy, leaf] = combos[++k % combos.length]!;
      build();
    });
  }

  const ball = sphere.create({ radius: 0.4 });
  const live: number[] = [];
  stage.every(400, () => {
    const b = rigidBody.create(world, {
      shape: ball,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 12, 5, (Math.random() - 0.5) * 12],
      restitution: 0.3,
    });
    stage.view(world, b);
    live.push(b.id);
    if (live.length > 40) {
      const old = rigidBody.get(world, live.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => {
    updateWorld(world, undefined, dt);
    stage.say(stage.preview ? brief : readout);
  });
  return stage.dispose;
};

export default mount;
