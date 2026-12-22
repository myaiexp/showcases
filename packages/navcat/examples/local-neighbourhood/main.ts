// findLocalNeighbourhood and getPolyWallSegments round a point
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findLocalNeighbourhood,
  findNearestPoly,
  getPolyWallSegments,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, marker, pathLine, ring } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer. Lit polygons are the local neighbourhood within the circle; red segments are their walls.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  let radius = 3;
  const pin = stage.add(marker(CYAN));
  const circle = stage.add(ring(1, CYAN, 0.03));
  let walls = stage.add(pathLine([]));
  let lit: DebugObject[] = [];
  const nearest = createFindNearestPolyResult();
  const mouse: Vec3 = [-3, 0, 5];
  let key = '';

  stage.tick((_dt, t) => {
    const [x, z] = stage.preview ? wander(t, 8.5, 8.5, 5, 0.3) : [mouse[0], mouse[2]];
    findNearestPoly(nearest, navMesh, [x, 0, z], [0.5, 2, 0.5], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    pin.position.set(...nearest.position);
    circle.position.set(nearest.position[0], nearest.position[1] + 0.1, nearest.position[2]);
    circle.scale.setScalar(radius);
    const hood = findLocalNeighbourhood(navMesh, nearest.nodeRef, nearest.position, radius, DEFAULT_QUERY_FILTER);
    const next = `${radius}|${hood.nodeRefs.join(',')}|${nearest.position.map((v) => v.toFixed(1))}`;
    if (next === key) return;
    key = next;
    for (const h of lit) stage.drop(h);
    lit = hood.nodeRefs.map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [0.2, 0.6, 1])));
    stage.drop(walls);
    walls = stage.add(pathLine([]));
    let segments = 0;
    for (const ref of hood.nodeRefs) {
      const w = getPolyWallSegments(navMesh, ref, DEFAULT_QUERY_FILTER, false); // walls only, no portals
      for (let i = 0; i + 5 < w.segmentVerts.length; i += 6) {
        const v = w.segmentVerts;
        walls.add(pathLine([[v[i]!, v[i + 1]!, v[i + 2]!], [v[i + 3]!, v[i + 4]!, v[i + 5]!]], 0xff3b3b, 0.05, 0.2));
        segments++;
      }
    }
    stage.say(`${hood.nodeRefs.length} polygons in the neighbourhood, ${segments} wall segments`);
  });
  if (!stage.preview) {
    stage.hover(level.meshes, (p) => {
      mouse[0] = p[0];
      mouse[2] = p[2];
    });
    stage.slider('radius', { min: 1, max: 6, step: 0.5, value: radius, onInput: (v) => (radius = v) });
  }
  return stage.dispose;
};

export default mount;
