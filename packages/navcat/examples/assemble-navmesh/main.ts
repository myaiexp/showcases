// createNavMesh, buildTile and addTile make the runtime navmesh
import type { Mount } from '@/types.ts';
import {
  addTile,
  type Box3,
  buildCompactHeightfield,
  BuildContext,
  buildContours,
  buildDistanceField,
  buildPolyMesh,
  buildPolyMeshDetail,
  buildRegions,
  buildTile,
  calculateGridSize,
  calculateMeshBounds,
  ContourBuildFlags,
  createHeightfield,
  createNavMesh,
  erodeWalkableArea,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  polyMeshDetailToTileDetailMesh,
  polyMeshToTilePolys,
  rasterizeTriangles,
  WALKABLE_AREA,
} from 'navcat';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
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
  const maxSimplificationError = 1.3; // voxels
  const maxEdgeLength = 12; // voxels
  const maxVerticesPerPoly = 5; // corners per polygon
  const sampleDist = 6 * cellSize; // detail mesh sample distance, world units
  const sampleMaxError = cellHeight; // detail mesh height error, world units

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

    // ...then partition the walkable surface into regions
    buildRegions(buildContext, compactHeightfield, borderSize, minRegionArea, mergeRegionArea);

    // 5. trace the region outlines into contours and simplify them
    const contourSet = buildContours(
      buildContext,
      compactHeightfield,
      maxSimplificationError,
      maxEdgeLength,
      ContourBuildFlags.CONTOUR_TESS_WALL_EDGES,
    );

    // 6. triangulate the contours into convex polygons
    const polyMesh = buildPolyMesh(buildContext, contourSet, maxVerticesPerPoly);
    for (let i = 0; i < polyMesh.nPolys; i++) {
      if (polyMesh.areas[i] === WALKABLE_AREA) polyMesh.areas[i] = 0; // area 0 is the base walkable area
      if (polyMesh.areas[i] === 0) polyMesh.flags[i] = 1; // flag 1 lets the default query filter in
    }

    // ...and sample heights inside each polygon for a detail mesh
    const polyMeshDetail = buildPolyMeshDetail(buildContext, polyMesh, compactHeightfield, sampleDist, sampleMaxError);

    // 7. convert to the runtime tile format (polygon neighbours, a detail mesh per polygon)
    const tilePolys = polyMeshToTilePolys(polyMesh);
    const tileDetailMesh = polyMeshDetailToTileDetailMesh(tilePolys.polys, polyMeshDetail);

    // 8. assemble the navmesh: one tile, covering the whole level
    const navMesh = createNavMesh();
    navMesh.tileWidth = polyMesh.bounds[3] - polyMesh.bounds[0];
    navMesh.tileHeight = polyMesh.bounds[5] - polyMesh.bounds[2];
    navMesh.origin[0] = polyMesh.bounds[0];
    navMesh.origin[1] = polyMesh.bounds[1];
    navMesh.origin[2] = polyMesh.bounds[2];
    const tile = buildTile({
      bounds: polyMesh.bounds,
      vertices: tilePolys.vertices,
      polys: tilePolys.polys,
      detailMeshes: tileDetailMesh.detailMeshes,
      detailVertices: tileDetailMesh.detailVertices,
      detailTriangles: tileDetailMesh.detailTriangles,
      tileX: 0,
      tileY: 0,
      tileLayer: 0,
      cellSize,
      cellHeight,
      walkableHeight: 2.0,
      walkableRadius: 0.3,
      walkableClimb: 0.5,
    });
    addTile(navMesh, tile);

    stage.drop(shown);
    shown = stage.show(createNavMeshHelper(navMesh));
    stage.say(`${Object.keys(navMesh.tiles).length} tile, ${tile.polys.length} polygons, ${tile.bvTree.nodes.length} BV nodes`);
  };

  build();
  const levelToggle = stage.toggle('Show the level', { checked: true, onChange: (on) => (level.group.visible = on) });
  // on a card the level blinks off and on, so the data stands alone half the time
  if (!levelToggle) stage.every(2200, (i) => (level.group.visible = i % 2 === 1));
  return stage.dispose;
};

export default mount;
