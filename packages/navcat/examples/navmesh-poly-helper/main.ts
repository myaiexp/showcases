// createNavMeshPolyHelper lights a polygon and its neighbours
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, getNodeByRef, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 29.5, 20.1],
    spin: 0.05,
    hint: 'Move the pointer over the floor: the polygon under it lights cyan and its neighbours orange.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const nearest = createFindNearestPolyResult();
  let lit: DebugObject[] = [];
  const light = (point: Vec3): void => {
    findNearestPoly(nearest, navMesh, point, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    for (const old of lit) stage.drop(old);

    // The node's links name its neighbours; each gets a helper of its own colour.
    const node = getNodeByRef(navMesh, nearest.nodeRef);
    const neighbours = node.links.map((i) => navMesh.links[i]!.toNodeRef);
    lit = [
      ...neighbours.map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [1, 0.5, 0.1]))),
      stage.show(createNavMeshPolyHelper(navMesh, nearest.nodeRef, [0, 0.75, 1])),
    ];
    stage.say(`polygon ${node.polyIndex}: ${neighbours.length} neighbours`);
  };

  light([0, 0, 0]);
  stage.hover(level.meshes, light);
  // a card lights a random polygon every moment
  const rand = mulberry32(12);
  if (stage.preview) stage.every(900, () => light(findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position as Vec3));
  return stage.dispose;
};

export default mount;
