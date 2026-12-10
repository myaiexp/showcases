// A generated heightfield becomes a static triangle mesh
// shapes roll over its hills
import { box, capsule, MotionType, rigidBody, type Shape, sphere, triangleMesh, updateWorld } from 'crashcat';
import { quat, randomQuat } from 'mathcat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { quickWorld } from '../../shared/world.ts';
import { heightGrid } from './terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [11, 9, 13], target: [0, 0.5, 0] });
  const { world, MOVING, STATIC } = quickWorld();

  // 40 x 40 cells over 20 m: positions are a flat [x, y, z, ...] array, indices three per triangle.
  const { positions, indices } = heightGrid(stage.preview ? 24 : 40, 20, (x, z) => 1.3 * Math.sin(x * 0.45) * Math.cos(z * 0.38) + 0.35 * Math.sin(x * 1.1 + z * 0.9));
  const terrain = triangleMesh.create({ positions, indices });
  const ground = rigidBody.create(world, {
    shape: terrain,
    motionType: MotionType.STATIC,
    objectLayer: STATIC,
    friction: 0.5,
  });
  stage.view(world, ground, { color: 0xc7cbd4 });

  const shapes: Shape[] = [
    sphere.create({ radius: 0.45 }),
    box.create({ halfExtents: [0.4, 0.4, 0.4] }),
    capsule.create({ halfHeightOfCylinder: 0.3, radius: 0.28 }),
  ];
  let n = 0;
  const ids: number[] = [];
  stage.every(stage.preview ? 300 : 220, () => {
    const body = rigidBody.create(world, {
      shape: shapes[n++ % shapes.length]!,
      motionType: MotionType.DYNAMIC,
      objectLayer: MOVING,
      position: [(Math.random() - 0.5) * 12, 6, (Math.random() - 0.5) * 12],
      quaternion: randomQuat(quat.create()),
      friction: 0.5,
      restitution: 0.2,
    });
    stage.view(world, body);
    ids.push(body.id);
    if (ids.length > (stage.preview ? 40 : 90)) {
      const old = rigidBody.get(world, ids.shift()!);
      if (old) rigidBody.remove(world, old);
    }
  });

  stage.tick((dt) => updateWorld(world, undefined, dt));
  stage.say(`triangleMesh.create: ${positions.length / 3} vertices, ${indices.length / 3} triangles`);
  return stage.dispose;
};

export default mount;
