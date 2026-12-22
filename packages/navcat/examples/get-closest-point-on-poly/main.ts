// getClosestPointOnPoly clamps a probe onto one polygon
import {
  createFindNearestPolyResult,
  createGetClosestPointOnPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  getClosestPointOnPoly,
  type NodeRef,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, marker, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Click to choose the polygon (blue). Move the pointer to move the pink probe, which hovers 1.5 above the floor.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const nearest = createFindNearestPolyResult();
  let polyRef: NodeRef = -1;
  let centre: Vec3 = [0, 0, 0];
  let lit: DebugObject | null = null;
  const choose = (p: Vec3): void => {
    findNearestPoly(nearest, navMesh, p, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    polyRef = nearest.nodeRef;
    centre = nearest.position.slice() as Vec3;
    stage.drop(lit);
    lit = stage.show(createNavMeshPolyHelper(navMesh, polyRef, [0.2, 0.5, 1]));
  };
  choose([2, 0, -1]);

  const probe = stage.add(marker(PINK, 0.14));
  let link = stage.add(pathLine([]));
  const mouse: Vec3 = [-6, 0, 6];
  const closest = createGetClosestPointOnPolyResult();
  stage.tick((_dt, t) => {
    const [dx, dz] = wander(t, 6, 6, 0, 0.4);
    const x = stage.preview ? centre[0] + dx : mouse[0];
    const z = stage.preview ? centre[2] + dz : mouse[2];
    const position: Vec3 = [x, centre[1] + 1.5, z];
    probe.position.set(x, position[1] - 0.46, z);
    // the nearest point of this one polygon, whatever else is closer on the mesh
    getClosestPointOnPoly(closest, navMesh, polyRef, position);
    stage.drop(link);
    link = stage.add(pathLine([position, closest.position], closest.isOverPoly ? 0x4fe36a : YELLOW, 0.025, 0));
    link.add(dot(closest.position, closest.isOverPoly ? 0x4fe36a : YELLOW, 0.14));
    stage.say(closest.isOverPoly ? 'isOverPoly: the probe is above the polygon' : 'isOverPoly false: clamped to the polygon edge');
  });
  stage.hover(level.meshes, (p) => {
    mouse[0] = p[0];
    mouse[2] = p[2];
  });
  stage.pick(level.meshes, choose);
  return stage.dispose;
};

export default mount;
