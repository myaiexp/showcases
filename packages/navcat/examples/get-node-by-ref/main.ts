// getNodeByRef: the node under a roaming probe, as a readout
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, getNodeByRef, type NodeRef, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { marker, PINK } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer over the courtyard: the polygon under it is looked up with getNodeByRef.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const probe = stage.add(marker(PINK, 0.16));
  const nearest = createFindNearestPolyResult();
  const mouse: Vec3 = [0, 0, 6];
  let lit: DebugObject | null = null;
  let litRef: NodeRef = -2;

  stage.tick((_dt, t) => {
    const [x, z] = stage.preview ? wander(t, 9, 9, 0, 0.35) : [mouse[0], mouse[2]];
    findNearestPoly(nearest, navMesh, [x, 0, z], [0.5, 2, 0.5], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    probe.position.set(...nearest.position);
    if (nearest.nodeRef === litRef) return;
    litRef = nearest.nodeRef;
    stage.drop(lit);
    lit = stage.show(createNavMeshPolyHelper(navMesh, nearest.nodeRef, [1, 0.8, 0.2]));
    // a node is the navmesh's record for one polygon: where it lives and what it links to
    const node = getNodeByRef(navMesh, nearest.nodeRef)!;
    stage.say(`node ${node.index}: tile ${node.tileId}, poly ${node.polyIndex}, area ${node.area}, flags ${node.flags}, ${node.links.length} links`);
  });
  stage.hover(level.meshes, (p) => {
    mouse[0] = p[0];
    mouse[2] = p[2];
  });
  return stage.dispose;
};

export default mount;
