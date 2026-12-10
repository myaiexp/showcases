// findNodePath: each polygon on the route is lit
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findNodePath,
  findRandomPoint,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, PINK } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { heat } from '../../shared/q-props.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 26, 18],
    hint: 'Click to place the start, then the end. Polygons are shaded from the start (blue) to the end (red).',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-8, 0, 8];
  let end: Vec3 = [8, 0, -8];
  let lit: DebugObject[] = [];

  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const startNode = createFindNearestPolyResult();
  const endNode = createFindNearestPolyResult();
  const update = (): void => {
    // The long way round findPath: snap both points to a polygon, then search polygon to polygon.
    findNearestPoly(startNode, navMesh, start, halfExtents, DEFAULT_QUERY_FILTER);
    findNearestPoly(endNode, navMesh, end, halfExtents, DEFAULT_QUERY_FILTER);
    for (const helper of lit) stage.drop(helper);
    lit = [];
    startPin.position.set(...startNode.position);
    endPin.position.set(...endNode.position);
    if (!startNode.success || !endNode.success) return stage.say('findNearestPoly found no polygon near a point');
    const nodePath = findNodePath(
      navMesh,
      startNode.nodeRef,
      endNode.nodeRef,
      startNode.position,
      endNode.position,
      DEFAULT_QUERY_FILTER,
    );
    nodePath.path.forEach((nodeRef, i) => {
      lit.push(stage.show(createNavMeshPolyHelper(navMesh, nodeRef, heat(0.6 - (i / nodePath.path.length) * 0.6))));
    });
    stage.say(`findNodePath: ${nodePath.path.length} polygons from start to end`);
  };

  const rand = mulberry32(31);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  shuffle();
  if (stage.preview) {
    stage.every(2400, shuffle);
  } else {
    let next: 'start' | 'end' = 'start';
    stage.pick(level.meshes, (p) => {
      if (next === 'start') start = p;
      else end = p;
      next = next === 'start' ? 'end' : 'start';
      update();
    });
    stage.button('Random pair', shuffle);
  }
  return stage.dispose;
};

export default mount;
