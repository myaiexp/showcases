// raycastWithCosts: path cost accumulated along a ray
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  INVALID_NODE_REF,
  raycastWithCosts,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, LIME, marker, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer to move the ray end. The ray starts at the lime pin and stops at the first wall.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, [-8, 0, 8], [1, 2, 1], DEFAULT_QUERY_FILTER);
  stage.add(marker(LIME, 0.22, startNode.position));
  let drawn = stage.add(pathLine([]));
  const mouse: Vec3 = [8, 0, -8];

  stage.tick((_dt, t) => {
    const [x, z] = stage.preview ? wander(t, 9, 9, 2, 0.3) : [mouse[0], mouse[2]];
    const from = startNode.position;
    const end: Vec3 = [x, from[1], z];
    // prevRef is the polygon the ray came from; there is none here, so INVALID_NODE_REF.
    const result = raycastWithCosts(navMesh, startNode.nodeRef, from, end, DEFAULT_QUERY_FILTER, INVALID_NODE_REF);
    const clear = result.t >= 1;
    const stop: Vec3 = clear ? end : [from[0] + (end[0] - from[0]) * result.t, from[1], from[2] + (end[2] - from[2]) * result.t];
    stage.drop(drawn);
    drawn = stage.add(pathLine([from, stop], clear ? 0x4fe36a : 0xff3b3b, 0.06, 0.25));
    drawn.add(dot(end, 0xffffff, 0.12));
    stage.say(
      `pathCost ${result.pathCost.toFixed(2)} over ${result.path.length} polygons, ` +
        `straight distance ${Math.hypot(stop[0] - from[0], stop[2] - from[2]).toFixed(2)}`,
    );
  });
  stage.hover(level.meshes, (p) => {
    mouse[0] = p[0];
    mouse[2] = p[2];
  });
  return stage.dispose;
};

export default mount;
