// Sliced A*: a few iterations per tick until the goal is found
import {
  createFindNearestPolyResult,
  createSlicedNodePathQuery,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  finalizeSlicedFindNodePath,
  initSlicedFindNodePath,
  SlicedFindNodePathStatusFlags,
  updateSlicedFindNodePath,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createSearchNodesHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30, 17],
    hint: 'Click the maze to set a new goal. Each step runs a few A* iterations; the yellow search nodes grow until the goal is reached.',
  });
  const level = maze();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const start: Vec3 = [-8.4, 0, -8.4];
  stage.add(marker(LIME, 0.22, start));
  const goalPin = stage.add(marker(PINK));
  const halfExtents: Vec3 = [1, 1, 1];
  const startNode = createFindNearestPolyResult();
  const endNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, start, halfExtents, DEFAULT_QUERY_FILTER);

  let iterationsPerStep = 2;
  let search: DebugObject | null = null;
  let route = stage.add(pathLine([]));
  let expanded = 0;
  let waiting = 0;
  const query = createSlicedNodePathQuery();

  const begin = (goal: Vec3): void => {
    findNearestPoly(endNode, navMesh, goal, halfExtents, DEFAULT_QUERY_FILTER);
    if (!endNode.success) return;
    goalPin.position.set(...endNode.position);
    stage.drop(route);
    route = stage.add(pathLine([]));
    expanded = 0;
    waiting = 0;
    initSlicedFindNodePath(navMesh, query, startNode.nodeRef, endNode.nodeRef, startNode.position, endNode.position, DEFAULT_QUERY_FILTER);
  };

  // One step: update a few iterations, redraw the search, and finalize once it is no longer IN_PROGRESS.
  const step = (): void => {
    if (waiting > 0) {
      if (--waiting === 0) begin(randomGoal());
      return;
    }
    if (!(query.status & SlicedFindNodePathStatusFlags.IN_PROGRESS)) return;
    expanded += updateSlicedFindNodePath(navMesh, query, iterationsPerStep);
    stage.drop(search);
    search = stage.show(createSearchNodesHelper(query.nodes));
    if (query.status & SlicedFindNodePathStatusFlags.IN_PROGRESS) {
      return stage.say(`updateSlicedFindNodePath: ${expanded} iterations so far, ${query.openList.length} nodes open`);
    }
    const done = finalizeSlicedFindNodePath(navMesh, query);
    const points = done.path.map((ref) => query.nodes[ref]![0]!.position);
    stage.drop(route);
    route = stage.add(pathLine([start, ...points], ORANGE, 0.05, 0.3));
    stage.say(`finalizeSlicedFindNodePath: ${done.pathCount} polygons after ${expanded} iterations`);
    waiting = stage.preview ? 18 : 0;
  };

  const rand = mulberry32(6);
  const randomGoal = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  begin(randomGoal());
  stage.every(90, step);
  if (!stage.preview) {
    stage.pick(level.meshes, (p) => begin(p));
    stage.slider('iterations per step', { min: 1, max: 20, step: 1, value: iterationsPerStep, onInput: (v) => (iterationsPerStep = v) });
    stage.button('Random goal', () => begin(randomGoal()));
  }
  return stage.dispose;
};

export default mount;
