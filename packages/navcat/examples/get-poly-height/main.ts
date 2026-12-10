// getPolyHeight: balls land on the detail-mesh height of terrain
import {
  createFindNearestPolyResult,
  createGetPolyHeightResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  getPolyHeight,
  getTileAndPolyByRef,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, PALETTE } from '../../shared/draw.ts';
import { terrain } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

type Ball = { mesh: ReturnType<typeof dot>; x: number; z: number; y: number; floor: number; rest: number };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 27, 25], target: [0, 1, 0], hint: 'Each ball drops from 9 units up and stops at getPolyHeight for its x and z.' });
  const level = terrain();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh(
    { positions, indices },
    navOptions({ cellSize: 0.25, cellHeight: 0.2, walkableClimbWorld: 0.4, walkableHeightWorld: 1.6 }),
  );
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(48);
  const nearest = createFindNearestPolyResult();
  const heightResult = createGetPolyHeightResult();
  const balls: Ball[] = [];
  const launch = (b: Ball): void => {
    const p = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position;
    b.x = p[0];
    b.z = p[2];
    b.y = 9 + rand() * 3;
    b.rest = 0;
    // x and z pick the polygon; the detail mesh inside it gives the height at that exact point
    findNearestPoly(nearest, navMesh, [b.x, p[1], b.z] as Vec3, [0.2, 3, 0.2], DEFAULT_QUERY_FILTER);
    const tp = getTileAndPolyByRef(nearest.nodeRef, navMesh);
    b.floor = p[1];
    if (nearest.success && tp.success) {
      getPolyHeight(heightResult, tp.tile, tp.poly, tp.polyIndex, [b.x, p[1], b.z]);
      if (heightResult.success) b.floor = heightResult.height;
    }
  };
  const N = stage.preview ? 14 : 30;
  for (let i = 0; i < N; i++) {
    const b: Ball = { mesh: stage.add(dot([0, 0, 0], PALETTE[i % PALETTE.length]!, 0.2)), x: 0, z: 0, y: 0, floor: 0, rest: 0 };
    launch(b);
    b.y += i * 1.2; // staggered release
    balls.push(b);
  }
  stage.tick((dt) => {
    for (const b of balls) {
      if (b.y > b.floor) b.y = Math.max(b.floor, b.y - (3 + (9 - (b.y - b.floor)) * 2.2) * dt);
      else if ((b.rest += dt) > 2.5) launch(b);
      b.mesh.position.set(b.x, b.y, b.z);
    }
    stage.say(`${balls.filter((b) => b.y <= b.floor).length} of ${balls.length} balls have landed`);
  });
  return stage.dispose;
};

export default mount;
