// The README's navcat/three snippet: meshes in, navmesh helper, path spheres, search nodes
import * as THREE from 'three';
import { DEFAULT_QUERY_FILTER, findPath, type Vec3 } from 'navcat';
import { generateSoloNavMesh, type SoloNavMeshInput, type SoloNavMeshOptions } from 'navcat/blocks';
import { createNavMeshHelper, createSearchNodesHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { clay } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [7, 9, 8], spin: 0.1 });

  // a simple three.js scene: a 10×10 floor and a 1 m box (clay() only adds a depth offset)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), clay(0x808080));
  floor.rotation.x = -Math.PI / 2;
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), clay(0x8080ff));
  box.position.set(0, 0.5, 0);
  stage.add(floor);
  stage.add(box);

  // generation input
  const [positions, indices] = getPositionsAndIndices([floor, box]);
  const input: SoloNavMeshInput = { positions, indices };

  // generation options, as in the snippet: a small agent, so the box top is walkable too
  const cellSize = 0.15;
  const cellHeight = 0.15;
  const walkableRadiusWorld = 0.1;
  const walkableClimbWorld = 0.5;
  const walkableHeightWorld = 0.25;
  const detailSampleDistanceVoxels = 6;
  const options: SoloNavMeshOptions = {
    cellSize,
    cellHeight,
    walkableRadiusWorld,
    walkableRadiusVoxels: Math.ceil(walkableRadiusWorld / cellSize),
    walkableClimbWorld,
    walkableClimbVoxels: Math.ceil(walkableClimbWorld / cellHeight),
    walkableHeightWorld,
    walkableHeightVoxels: Math.ceil(walkableHeightWorld / cellHeight),
    walkableSlopeAngleDegrees: 45,
    borderSize: 0,
    minRegionArea: 8,
    mergeRegionArea: 20,
    maxSimplificationError: 1.3,
    maxEdgeLength: 12,
    maxVerticesPerPoly: 5,
    detailSampleDistance: detailSampleDistanceVoxels < 0.9 ? 0 : cellSize * detailSampleDistanceVoxels,
    detailSampleMaxError: cellHeight * 1,
  };

  // generate a navmesh and visualize it
  const { navMesh } = generateSoloNavMesh(input, options);
  stage.show(createNavMeshHelper(navMesh));

  // find a path and show its points as red spheres, plus the A* search nodes behind it
  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const corners: [Vec3, Vec3][] = [
    [[-4, 0, -4], [4, 0, 4]],
    [[4, 0, -4], [-4, 0, 4]],
    [[-4, 0, 0.2], [4, 0, -0.2]],
  ];
  let spheres: THREE.Object3D[] = [];
  let searchNodes: DebugObject | null = null;
  let i = 0;
  const go = (): void => {
    const [start, end] = corners[i++ % corners.length]!;
    const path = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    for (const s of spheres) stage.drop(s);
    spheres = path.path.map((point) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.1), new THREE.MeshStandardMaterial({ color: 0xff0000 }));
      sphere.position.set(point.position[0], point.position[1], point.position[2]);
      return stage.add(sphere);
    });
    stage.drop(searchNodes);
    searchNodes = path.nodePath ? stage.show(createSearchNodesHelper(path.nodePath.nodes)) : null;
    stage.say(`${path.path.length} path points; yellow: the polygons A* searched`);
  };
  go();
  stage.every(2500, go);
  return stage.dispose;
};

export default mount;
