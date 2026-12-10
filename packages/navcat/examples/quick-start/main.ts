// The README's quick start: raw positions and indices in, a navmesh and a path out
import * as THREE from 'three';
import { DEFAULT_QUERY_FILTER, findPath, type Vec3 } from 'navcat';
import { generateSoloNavMesh, type SoloNavMeshInput, type SoloNavMeshOptions } from 'navcat/blocks';
import { createNavMeshHelper } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { marker, ORANGE, pathLine, PINK } from '../../shared/draw.ts';
import { clay, FLOOR } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';
import { levelTriangles } from './geometry.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [8, 11, 9], spin: 0.08 });

  /* generation input: a 10×10 floor and a wall, as flat arrays (see geometry.ts) */
  const { positions, indices } = levelTriangles();
  const input: SoloNavMeshInput = { positions, indices };

  // the same triangles drawn with three.js, only so there is something to look at
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  shape.setIndex(new THREE.BufferAttribute(indices, 1));
  shape.computeVertexNormals();
  stage.add(new THREE.Mesh(shape, clay(FLOOR)));

  /* generation options: the README's defaults for a human-sized agent in a 1 m world */
  const cellSize = 0.15;
  const cellHeight = 0.25;
  const walkableRadiusWorld = 0.3;
  const walkableHeightWorld = 2.0;
  const walkableClimbWorld = 0.5;
  const walkableSlopeAngleDegrees = 45;
  const walkableRadiusVoxels = Math.ceil(walkableRadiusWorld / cellSize);
  const walkableClimbVoxels = Math.ceil(walkableClimbWorld / cellHeight);
  const walkableHeightVoxels = Math.ceil(walkableHeightWorld / cellHeight);
  const detailSampleDistanceVoxels = 6;
  const detailSampleMaxErrorVoxels = 1;

  const options: SoloNavMeshOptions = {
    cellSize,
    cellHeight,
    walkableRadiusWorld,
    walkableRadiusVoxels,
    walkableClimbWorld,
    walkableClimbVoxels,
    walkableHeightWorld,
    walkableHeightVoxels,
    walkableSlopeAngleDegrees,
    borderSize: 0,
    minRegionArea: 8,
    mergeRegionArea: 20,
    maxSimplificationError: 1.3,
    maxEdgeLength: 12,
    maxVerticesPerPoly: 5,
    detailSampleDistance: detailSampleDistanceVoxels < 0.9 ? 0 : cellSize * detailSampleDistanceVoxels,
    detailSampleMaxError: cellHeight * detailSampleMaxErrorVoxels,
  };

  /* generate the navmesh */
  const result = generateSoloNavMesh(input, options);
  const navMesh = result.navMesh;
  stage.show(createNavMeshHelper(navMesh));

  /* find a path: corner to corner, round the wall, then the other diagonal */
  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const trips: [Vec3, Vec3][] = [
    [[-4, 0, -4], [4, 0, 4]],
    [[4, 0, -4], [-4, 0, 4]],
  ];
  let drawn: THREE.Object3D[] = [];
  let trip = 0;
  const show = (): void => {
    const [start, end] = trips[trip++ % trips.length]!;
    const path = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    for (const d of drawn) stage.drop(d);
    drawn = [
      stage.add(marker(ORANGE, 0.2, start)),
      stage.add(marker(PINK, 0.2, end)),
      stage.add(pathLine(path.path.map((p) => p.position))),
    ];
    const points = path.path.map((p) => `[${p.position.map((v) => v.toFixed(1)).join(', ')}]`);
    stage.say(`path: ${points.join(' → ')}`);
  };
  show();
  stage.every(3000, show);
  return stage.dispose;
};

export default mount;
