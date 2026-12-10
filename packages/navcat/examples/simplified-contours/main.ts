// buildContours with a chosen maxSimplificationError and flags
import {
  BuildContext,
  buildCompactHeightfield,
  buildContours,
  buildDistanceField,
  buildRegions,
  calculateGridSize,
  calculateMeshBounds,
  type Box3,
  ContourBuildFlags,
  createHeightfield,
  erodeWalkableArea,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  rasterizeTriangles,
} from 'navcat';
import { createSimplifiedContoursHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 21.2], spin: 0.08 });
  const level = courtyard();
  stage.add(level.group);
  level.group.visible = false; // the contours lie on the floor, so the level starts hidden
  stage.toggle('Show the level', { checked: false, onChange: (on) => (level.group.visible = on) });
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // generation settings
  const cellSize = 0.25;
  const cellHeight = 0.25;
  const walkableClimbVoxels = Math.ceil(0.5 / cellHeight);
  const walkableHeightVoxels = Math.ceil(2.0 / cellHeight);
  const walkableRadiusVoxels = Math.ceil(0.3 / cellSize);
  const maxEdgeLength = 12; // voxels

  // Steps 0-4 run once: the compact heightfield with its regions is the input of buildContours.
  const buildContext = BuildContext.create();
  const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
  markWalkableTriangles(positions, indices, triAreaIds, 45);
  const bounds: Box3 = [0, 0, 0, 0, 0, 0];
  calculateMeshBounds(bounds, positions, indices);
  const [gridWidth, gridHeight] = calculateGridSize([0, 0], bounds, cellSize);
  const heightfield = createHeightfield(gridWidth, gridHeight, bounds, cellSize, cellHeight);
  rasterizeTriangles(buildContext, heightfield, positions, indices, triAreaIds, walkableClimbVoxels);
  filterLowHangingWalkableObstacles(heightfield, walkableClimbVoxels);
  filterLedgeSpans(heightfield, walkableHeightVoxels, walkableClimbVoxels);
  filterWalkableLowHeightSpans(heightfield, walkableHeightVoxels);
  const compactHeightfield = buildCompactHeightfield(buildContext, walkableHeightVoxels, walkableClimbVoxels, heightfield);
  erodeWalkableArea(walkableRadiusVoxels, compactHeightfield);
  buildDistanceField(compactHeightfield);
  buildRegions(buildContext, compactHeightfield, 0, 8, 20);

  // 5. Trace the outlines again whenever the tolerance or the flags change.
  let shown: DebugObject | null = null;
  const contour = (maxSimplificationError: number, flags: number): void => {
    const contourSet = buildContours(buildContext, compactHeightfield, maxSimplificationError, maxEdgeLength, flags);
    stage.drop(shown);
    shown = stage.show(createSimplifiedContoursHelper(contourSet));
    const vertices = contourSet.contours.reduce((n, c) => n + c.nVertices, 0);
    const raw = contourSet.contours.reduce((n, c) => n + c.nRawVertices, 0);
    stage.say(`maxSimplificationError ${maxSimplificationError}: ${vertices} vertices, from ${raw} raw`);
  };

  const WALLS = ContourBuildFlags.CONTOUR_TESS_WALL_EDGES;
  const AREAS = ContourBuildFlags.CONTOUR_TESS_AREA_EDGES;
  const VALUES = [0, 0.6, 1.3, 2.5, 5];
  let error = VALUES[0]!;
  let flags: number = WALLS;
  contour(error, flags);
  const slider = stage.slider('maxSimplificationError', {
    min: 0, max: 6, step: 0.1, value: error,
    onInput: (v) => contour((error = v), flags),
  });
  stage.select('buildFlags', {
    options: [
      { value: WALLS, label: 'CONTOUR_TESS_WALL_EDGES' },
      { value: AREAS, label: 'CONTOUR_TESS_AREA_EDGES' },
      { value: WALLS | AREAS, label: 'both' },
    ],
    value: flags,
    onChange: (v) => contour(error, (flags = v)),
  });
  if (!slider) stage.every(1800, (i) => contour(VALUES[i % VALUES.length]!, flags));
  return stage.dispose;
};

export default mount;
