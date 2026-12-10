// moveAlongSurface: a ball slides along walls toward a target
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  moveAlongSurface,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, dot, LIME, marker, PINK, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer: the pink target follows it, and the lime ball is pushed toward it along the mesh. Blue polygons were visited.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const targetPin = stage.add(marker(PINK, 0.18));
  const ball = stage.add(dot([0, 0, 0], LIME, 0.25));
  let link = stage.add(pathLine([]));
  const target: Vec3 = [6, 0, 8];
  let lit: DebugObject[] = [];
  let litKey = '';

  const startNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, [-8, 0, 8], [1, 1, 1], DEFAULT_QUERY_FILTER);
  const position: Vec3 = [...startNode.position];
  let nodeRef = startNode.nodeRef;
  const speed = 5;

  stage.tick((dt, t) => {
    if (stage.preview) {
      const [x, z] = wander(t, 11, 11, 1, 0.45);
      target[0] = x;
      target[2] = z;
    }
    targetPin.position.set(target[0], position[1], target[2]);
    // Step toward the target at a fixed speed, then let moveAlongSurface clip that step to the mesh.
    const dx = target[0] - position[0];
    const dz = target[2] - position[2];
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) return;
    const k = Math.min(dist, speed * dt) / dist;
    const wanted: Vec3 = [position[0] + dx * k, position[1], position[2] + dz * k];
    const result = moveAlongSurface(navMesh, nodeRef, position, wanted, DEFAULT_QUERY_FILTER);
    if (!result.success) return;
    position[0] = result.position[0];
    position[1] = result.position[1];
    position[2] = result.position[2];
    nodeRef = result.nodeRef;
    ball.position.set(position[0], position[1] + 0.25, position[2]);

    stage.drop(link);
    link = stage.add(pathLine([[position[0], position[1], position[2]], [target[0], position[1], target[2]]], CYAN, 0.025, 0.2));
    const key = result.visited.join(',');
    if (key !== litKey) {
      litKey = key;
      for (const helper of lit) stage.drop(helper);
      lit = result.visited.map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [0.2, 0.5, 1])));
    }
    stage.say(`moveAlongSurface: ${result.visited.length} polygons visited this step`);
  });

  stage.hover(level.meshes, (p) => {
    target[0] = p[0];
    target[2] = p[2];
  });
  stage.pick(level.meshes, (p) => {
    target[0] = p[0];
    target[2] = p[2];
  });
  return stage.dispose;
};

export default mount;
