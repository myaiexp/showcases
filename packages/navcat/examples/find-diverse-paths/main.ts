// Diverse routes from findNodePath with a cost-raising QueryFilter
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findNodePath,
  findRandomPoint,
  findStraightPath,
  type NodeRef,
  type QueryFilter,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, PALETTE, PINK, pathLine } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Click to place the start, then the end. Each route avoids the polygons the earlier routes used.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-10, 0, -2];
  let end: Vec3 = [10, 0, 2];
  let penalty = 6;
  let count = 4;
  let drawn = stage.add(pathLine([]));
  const nearStart = createFindNearestPolyResult();
  const nearEnd = createFindNearestPolyResult();

  const update = (): void => {
    findNearestPoly(nearStart, navMesh, start, [1, 2, 1], DEFAULT_QUERY_FILTER);
    findNearestPoly(nearEnd, navMesh, end, [1, 2, 1], DEFAULT_QUERY_FILTER);
    stage.drop(drawn);
    drawn = stage.add(pathLine([]));
    startPin.position.set(...nearStart.position);
    endPin.position.set(...nearEnd.position);
    if (!nearStart.success || !nearEnd.success) return;

    // A custom filter: same walkability as the default, but a polygon costs more each time a route used it.
    const used = new Map<NodeRef, number>();
    const filter: QueryFilter = {
      passFilter: () => true,
      getCost(pa, pb, _navMesh, _prev, cur) {
        return Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]) * (1 + penalty * (used.get(cur) ?? 0));
      },
    };
    const lengths: string[] = [];
    for (let i = 0; i < count; i++) {
      const nodePath = findNodePath(navMesh, nearStart.nodeRef, nearEnd.nodeRef, nearStart.position, nearEnd.position, filter);
      if (!nodePath.success) break;
      for (const ref of nodePath.path) used.set(ref, (used.get(ref) ?? 0) + 1);
      const straight = findStraightPath(navMesh, nearStart.position, nearEnd.position, nodePath.path);
      drawn.add(pathLine(straight.path.map((p) => p.position), PALETTE[i]!, 0.06, 0.12 + i * 0.07));
      lengths.push(String(nodePath.path.length));
    }
    stage.say(`${lengths.length} routes, polygons per route: ${lengths.join(', ')}`);
  };
  update();

  const rand = mulberry32(33);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  if (stage.preview) stage.every(3000, shuffle);
  else {
    let next: 'start' | 'end' = 'start';
    stage.pick(level.meshes, (p) => {
      if (next === 'start') start = p;
      else end = p;
      next = next === 'start' ? 'end' : 'start';
      update();
    });
    stage.slider('penalty', { min: 0, max: 20, step: 1, value: penalty, onInput: (v) => ((penalty = v), update()) });
    stage.slider('routes', { min: 1, max: 6, step: 1, value: count, onInput: (v) => ((count = v), update()) });
    stage.button('Random pair', shuffle);
  }
  return stage.dispose;
};

export default mount;
