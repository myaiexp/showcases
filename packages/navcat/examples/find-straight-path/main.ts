// String pulling: portals between polygons and the corners picked
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findNodePath,
  findRandomPoint,
  findStraightPath,
  getPortalPoints,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, dot, LIME, marker, ORANGE, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 26, 18],
    hint: 'Click to place the start, then the end. Yellow: portals between polygons (cyan end left, pink end right). Orange: the pulled string.',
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
  let drawn = stage.add(pathLine([]));

  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const startNode = createFindNearestPolyResult();
  const endNode = createFindNearestPolyResult();
  const update = (): void => {
    findNearestPoly(startNode, navMesh, start, halfExtents, DEFAULT_QUERY_FILTER);
    findNearestPoly(endNode, navMesh, end, halfExtents, DEFAULT_QUERY_FILTER);
    stage.drop(drawn);
    drawn = stage.add(pathLine([]));
    startPin.position.set(...startNode.position);
    endPin.position.set(...endNode.position);
    if (!startNode.success || !endNode.success) return;
    const nodePath = findNodePath(navMesh, startNode.nodeRef, endNode.nodeRef, startNode.position, endNode.position, DEFAULT_QUERY_FILTER);

    // The corridor is a chain of polygons; the edge shared by two neighbours is a portal.
    const left: Vec3 = [0, 0, 0];
    const right: Vec3 = [0, 0, 0];
    for (let i = 0; i + 1 < nodePath.path.length; i++) {
      if (!getPortalPoints(navMesh, nodePath.path[i]!, nodePath.path[i + 1]!, left, right)) continue;
      drawn.add(pathLine([left, right], YELLOW, 0.04, 0.2));
      drawn.add(dot([left[0], left[1] + 0.1, left[2]], CYAN, 0.08));
      drawn.add(dot([right[0], right[1] + 0.1, right[2]], PINK, 0.08));
    }

    // String pulling: the tightest line through every portal, bending only at wall corners.
    const straight = findStraightPath(navMesh, startNode.position, endNode.position, nodePath.path);
    drawn.add(pathLine(straight.path.map((p) => p.position), ORANGE, 0.07, 0.3));
    stage.say(`${nodePath.path.length - 1} portals, ${straight.path.length} straight-path points`);
  };

  const rand = mulberry32(17);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  shuffle();
  if (stage.preview) {
    stage.every(2500, shuffle);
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
