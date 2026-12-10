// The A* explored set from createSearchNodesHelper, as the goal moves
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findNodePath,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createSearchNodesHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, PINK, pathLine } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30, 17],
    hint: 'Move the pointer over the maze: the goal follows it. Yellow dots are the nodes A* expanded.',
  });
  const level = maze();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const start: Vec3 = [-8.4, 0, -8.4];
  stage.add(marker(LIME, 0.22, start));
  const goalPin = stage.add(marker(PINK));
  let search: DebugObject | null = null;
  let route = stage.add(pathLine([]));

  const halfExtents: Vec3 = [1, 1, 1];
  const startNode = createFindNearestPolyResult();
  const endNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, start, halfExtents, DEFAULT_QUERY_FILTER);
  let lastRef = -2;
  const setGoal = (goal: Vec3): void => {
    findNearestPoly(endNode, navMesh, goal, halfExtents, DEFAULT_QUERY_FILTER);
    if (!endNode.success || endNode.nodeRef === lastRef) return;
    lastRef = endNode.nodeRef;
    goalPin.position.set(...endNode.position);
    const nodePath = findNodePath(navMesh, startNode.nodeRef, endNode.nodeRef, startNode.position, endNode.position, DEFAULT_QUERY_FILTER);
    // nodePath.nodes is the search's node pool: every polygon it reached, with its parent.
    stage.drop(search);
    search = stage.show(createSearchNodesHelper(nodePath.nodes));
    stage.drop(route);
    // the path itself, as the position each search node on it was reached at
    const reached = nodePath.path.map((ref) => nodePath.nodes[ref]![0]!.position);
    route = stage.add(pathLine([start, ...reached], 0xff7a1a, 0.05, 0.3));
    stage.say(`${Object.keys(nodePath.nodes).length} polygons expanded to find a ${nodePath.path.length}-polygon path`);
  };

  if (stage.preview) {
    stage.tick((_dt, t) => {
      const [x, z] = wander(t, 8, 8, 0, 0.35);
      setGoal([x, 0, z]);
    });
  } else {
    setGoal([8.4, 0, 8.4]);
    stage.hover(level.meshes, (p) => setGoal(p));
    stage.pick(level.meshes, (p) => setGoal(p));
  }
  return stage.dispose;
};

export default mount;
