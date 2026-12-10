// The three heightfield filters, each toggled on its own
import type { Mount } from '@/types.ts';
import {
  type Box3,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  rasterizeTriangles,
} from 'navcat';
import { createHeightfieldHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import { countSpans } from '../../shared/g-props.ts';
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
  const build = (lowHanging: boolean, ledges: boolean, lowHeight: boolean): void => {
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

    // ...and run whichever of the three filters are switched on
    if (lowHanging) filterLowHangingWalkableObstacles(heightfield, walkableClimbVoxels);
    if (ledges) filterLedgeSpans(heightfield, walkableHeightVoxels, walkableClimbVoxels);
    if (lowHeight) filterWalkableLowHeightSpans(heightfield, walkableHeightVoxels);

    stage.drop(shown);
    shown = stage.show(createHeightfieldHelper(heightfield));
    stage.say(`${countSpans(heightfield, true)} of ${countSpans(heightfield)} spans walkable`);
  };

  // each combination in turn on a card; three toggles in the full view
  const state = { lowHanging: true, ledges: true, lowHeight: true };
  const rebuild = (): void => build(state.lowHanging, state.ledges, state.lowHeight);
  const toggles = [
    stage.toggle('filterLowHangingWalkableObstacles', { checked: true, onChange: (on) => ((state.lowHanging = on), rebuild()) }),
    stage.toggle('filterLedgeSpans', { checked: true, onChange: (on) => ((state.ledges = on), rebuild()) }),
    stage.toggle('filterWalkableLowHeightSpans', { checked: true, onChange: (on) => ((state.lowHeight = on), rebuild()) }),
  ];
  rebuild();
  if (!toggles[0]) {
    stage.every(1800, (i) => {
      const k = i % 5; // none, each alone, all
      build(k === 1 || k === 4, k === 2 || k === 4, k === 3 || k === 4);
    });
  }
  return stage.dispose;
};

export default mount;
