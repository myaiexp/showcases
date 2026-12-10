// FindStraightPathOptions: extra crossing points on a path
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findNodePath,
  findStraightPath,
  FindStraightPathOptions,
  StraightPathPointFlags,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, LIME, marker, ORANGE, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { rooms } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const OPTIONS = [
  { label: 'none', value: 0 },
  { label: 'AREA_CROSSINGS', value: FindStraightPathOptions.AREA_CROSSINGS },
  { label: 'ALL_CROSSINGS', value: FindStraightPathOptions.ALL_CROSSINGS },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 15],
    hint: 'Pick an option. START is green, END is pink, yellow points are the crossings it adds. The right half is a different area.',
  });
  const level = rooms();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());

  // Give the east half its own area, so there is an area border for AREA_CROSSINGS to find.
  for (const tile of Object.values(navMesh.tiles)) {
    tile.polys.forEach((poly, i) => {
      const x = poly.vertices.reduce((sum, v) => sum + tile.vertices[v * 3]!, 0) / poly.vertices.length;
      if (x < 1.5) return;
      poly.area = 2;
      navMesh.nodes[tile.polyNodes[i]!]!.area = 2;
    });
  }
  stage.show(createNavMeshHelper(navMesh));

  const start: Vec3 = [-9, 0, -5];
  const end: Vec3 = [9.5, 0, -5];
  stage.add(marker(LIME, 0.22, start));
  stage.add(marker(PINK, 0.22, end));
  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const startNode = createFindNearestPolyResult();
  const endNode = createFindNearestPolyResult();
  findNearestPoly(startNode, navMesh, start, halfExtents, DEFAULT_QUERY_FILTER);
  findNearestPoly(endNode, navMesh, end, halfExtents, DEFAULT_QUERY_FILTER);
  const nodePath = findNodePath(navMesh, startNode.nodeRef, endNode.nodeRef, startNode.position, endNode.position, DEFAULT_QUERY_FILTER);

  let drawn = stage.add(pathLine([]));
  const show = (option: number): void => {
    // The options argument is the last one of findStraightPath.
    const straight = findStraightPath(navMesh, startNode.position, endNode.position, nodePath.path, null, option);
    stage.drop(drawn);
    drawn = stage.add(pathLine(straight.path.map((p) => p.position), ORANGE, 0.05, 0.15));
    straight.path.forEach((p, i) => {
      // crossings and corners carry flags 0, which is also START: tell the start by its index
      const end = p.flags === StraightPathPointFlags.END;
      drawn.add(dot(p.position, i === 0 ? LIME : end ? PINK : YELLOW, i === 0 || end ? 0.18 : 0.13));
    });
    const label = OPTIONS.find((o) => o.value === option)!.label;
    stage.say(`${label}: ${straight.path.length} points on a ${nodePath.path.length}-polygon path`);
  };

  if (stage.preview) {
    let i = 0;
    show(OPTIONS[0]!.value);
    stage.every(2200, () => show(OPTIONS[++i % OPTIONS.length]!.value));
  } else {
    show(OPTIONS[1]!.value);
    stage.select('options', { options: OPTIONS.map((o) => ({ value: o.value, label: o.label })), value: OPTIONS[1]!.value, onChange: show });
  }
  return stage.dispose;
};

export default mount;
