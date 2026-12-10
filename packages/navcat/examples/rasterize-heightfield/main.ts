// rasterizeTriangles voxelizes the walkable triangles into spans
import type { Mount } from '@/types.ts';
import {
  type Box3,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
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

    stage.drop(shown);
    shown = stage.show(createHeightfieldHelper(heightfield));
    stage.say(`${gridWidth} x ${gridHeight} columns, ${countSpans(heightfield)} spans`);
  };

  build();
  const levelToggle = stage.toggle('Show the level', { checked: true, onChange: (on) => (level.group.visible = on) });
  // on a card the level blinks off and on, so the data stands alone half the time
  if (!levelToggle) stage.every(2200, (i) => (level.group.visible = i % 2 === 1));
  return stage.dispose;
};

export default mount;
