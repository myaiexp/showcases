// From triangles to navmesh: each generation stage, with its debug helper
import { generateSoloNavMesh } from 'navcat/blocks';
import {
  createCompactHeightfieldDistancesHelper,
  createCompactHeightfieldRegionsHelper,
  createCompactHeightfieldSolidHelper,
  createHeightfieldHelper,
  createNavMeshHelper,
  createPolyMeshDetailHelper,
  createPolyMeshHelper,
  createRawContoursHelper,
  createSimplifiedContoursHelper,
  createTriangleAreaIdsHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { tower } from '../../shared/levels-extra.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [13, 15, 15], target: [1, 1.5, 0], spin: 0.08 });
  const level = tower();
  stage.add(level.group);

  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const cellSize = 0.2;
  const cellHeight = 0.2;
  const { navMesh, intermediates } = generateSoloNavMesh(
    { positions, indices },
    {
      cellSize,
      cellHeight,
      walkableRadiusWorld: 0.3,
      walkableRadiusVoxels: Math.ceil(0.3 / cellSize),
      walkableClimbWorld: 0.4,
      walkableClimbVoxels: Math.ceil(0.4 / cellHeight),
      walkableHeightWorld: 1.8,
      walkableHeightVoxels: Math.ceil(1.8 / cellHeight),
      walkableSlopeAngleDegrees: 45,
      borderSize: 0,
      minRegionArea: 8,
      mergeRegionArea: 20,
      maxSimplificationError: 1.3,
      maxEdgeLength: 12,
      maxVerticesPerPoly: 5,
      detailSampleDistance: cellSize * 6,
      detailSampleMaxError: cellHeight,
    },
  );
  const { input, triAreaIds, heightfield, compactHeightfield, contourSet, polyMesh, polyMeshDetail } = intermediates;

  // Each stage: what it is, whether the level geometry stays visible, and its helper.
  const stages: [string, boolean, () => DebugObject][] = [
    ['input triangles marked walkable by slope', false, () => stage.show(createTriangleAreaIdsHelper(input, triAreaIds))],
    ['rasterized into a voxel heightfield', false, () => stage.show(createHeightfieldHelper(heightfield))],
    ['compact heightfield: open spans, eroded by the agent radius', false, () => stage.show(createCompactHeightfieldSolidHelper(compactHeightfield))],
    ['distance field: how far each span is from an edge', false, () => stage.show(createCompactHeightfieldDistancesHelper(compactHeightfield))],
    ['watershed regions', false, () => stage.show(createCompactHeightfieldRegionsHelper(compactHeightfield))],
    ['raw contours traced round each region', false, () => stage.show(createRawContoursHelper(contourSet))],
    ['simplified contours', false, () => stage.show(createSimplifiedContoursHelper(contourSet))],
    ['convex polygon mesh', false, () => stage.show(createPolyMeshHelper(polyMesh))],
    ['detail mesh: height samples inside each polygon', false, () => stage.show(createPolyMeshDetailHelper(polyMeshDetail))],
    ['the finished navmesh on the level', true, () => stage.show(createNavMeshHelper(navMesh))],
  ];

  let current: DebugObject | null = null;
  let index = -1;
  const show = (i: number): void => {
    index = (i + stages.length) % stages.length;
    const [label, keepLevel, make] = stages[index]!;
    stage.drop(current);
    current = make();
    level.group.visible = keepLevel;
    const time = intermediates.buildContext.times.reduce((sum, t) => sum + t.duration, 0);
    stage.say(`${index + 1}/${stages.length}  ${label}${keepLevel ? `  (built in ${time.toFixed(0)} ms)` : ''}`);
  };
  show(0);

  let auto = true;
  stage.every(stage.preview ? 1800 : 2600, () => {
    if (auto) show(index + 1);
  });
  stage.button('◀ stage', () => {
    auto = false;
    show(index - 1);
  });
  stage.button('stage ▶', () => {
    auto = false;
    show(index + 1);
  });
  stage.toggle('auto-play', { checked: true, onChange: (on) => (auto = on) });
  return stage.dispose;
};

export default mount;
