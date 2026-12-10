// erodeWalkableArea pulls the walkable surface back from walls
import type { Mount } from '@/types.ts';
import {
  type Box3,
  buildCompactHeightfield,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
  erodeWalkableArea,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  rasterizeTriangles,
} from 'navcat';
import { createCompactHeightfieldSolidHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 21.2], spin: 0.08 });
  const level = courtyard();
  stage.add(level.group);

  // 0. the input: flat position and index arrays pulled out of the three.js meshes
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // generation settings
  const cellSize = 0.25; // horizontal voxel size, world units
  const cellHeight = 0.25; // vertical voxel size, world units
  const walkableSlopeAngleDegrees = 45; // steepest walkable slope
  const walkableClimbVoxels = Math.ceil(0.5 / cellHeight); // a 0.5 m step, in voxels
  const walkableHeightVoxels = Math.ceil(2.0 / cellHeight); // a 2 m agent, in voxels

  let shown: DebugObject | null = null;
  const build = (walkableRadiusVoxels: number): void => {
    // the build context collects the logs and timings of every step
    const buildContext = BuildContext.create();

    // 1. mark the walkable triangles (slope check), one area id per triangle
    const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
    markWalkableTriangles(positions, indices, triAreaIds, walkableSlopeAngleDegrees);

    // 2. rasterize the triangles into a heightfield
    const bounds: Box3 = [0, 0, 0, 0, 0, 0];
    calculateMeshBounds(bounds, positions, indices);
    const [gridWidth, gridHeight] = calculateGridSize([0, 0], bounds, cellSize);
    const heightfield = createHeightfield(gridWidth, gridHeight, bounds, cellSize, cellHeight);
    rasterizeTriangles(buildContext, heightfield, positions, indices, triAreaIds, walkableClimbVoxels);

    // ...and filter the spans an agent could not stand on
    filterLowHangingWalkableObstacles(heightfield, walkableClimbVoxels);
    filterLedgeSpans(heightfield, walkableHeightVoxels, walkableClimbVoxels);
    filterWalkableLowHeightSpans(heightfield, walkableHeightVoxels);

    // 3. compact the heightfield: only the open spans, with their neighbours
    const compactHeightfield = buildCompactHeightfield(buildContext, walkableHeightVoxels, walkableClimbVoxels, heightfield);

    // ...and erode the walkable area by the agent radius
    erodeWalkableArea(walkableRadiusVoxels, compactHeightfield);

    stage.drop(shown);
    shown = stage.show(createCompactHeightfieldSolidHelper(compactHeightfield));
    stage.say(`radius ${walkableRadiusVoxels} voxels (${(walkableRadiusVoxels * cellSize).toFixed(2)} m): ${compactHeightfield.areas.filter(Boolean).length} walkable spans left`);
  };

  const VALUES = [0, 1, 2, 4, 6, 8];
  build(VALUES[0]!);
  const slider = stage.slider('walkableRadiusVoxels', { min: 0, max: 10, step: 1, value: VALUES[0]!, onInput: build });
  if (!slider) stage.every(1600, (i) => build(VALUES[i % VALUES.length]!));
  return stage.dispose;
};

export default mount;
