// buildRegionsMonotone sweeps the heightfield into long strips
import type { Mount } from '@/types.ts';
import {
  type Box3,
  buildCompactHeightfield,
  BuildContext,
  buildDistanceField,
  buildRegionsMonotone,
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
import { createCompactHeightfieldRegionsHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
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
  const walkableRadiusVoxels = Math.ceil(0.3 / cellSize); // a 0.3 m radius, in voxels
  const borderSize = 0; // only a tiled navmesh needs a border
  const minRegionArea = 8; // voxels
  const mergeRegionArea = 20; // voxels

  let shown: DebugObject | null = null;
  const build = (): void => {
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

    // 4. a distance field from the walls, which the watershed partition floods
    buildDistanceField(compactHeightfield);

    // ...then partition the walkable surface into monotone regions
    buildRegionsMonotone(buildContext, compactHeightfield, borderSize, minRegionArea, mergeRegionArea);

    stage.drop(shown);
    shown = stage.show(createCompactHeightfieldRegionsHelper(compactHeightfield));
    stage.say(`monotone: ${compactHeightfield.maxRegions} regions`);
  };

  build();
  const levelToggle = stage.toggle('Show the level', { checked: true, onChange: (on) => (level.group.visible = on) });
  // on a card the level blinks off and on, so the data stands alone half the time
  if (!levelToggle) stage.every(2200, (i) => (level.group.visible = i % 2 === 1));
  return stage.dispose;
};

export default mount;
