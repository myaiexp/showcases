// The README's solo pipeline, with a hook to paint areas
import {
  addTile,
  BuildContext,
  buildCompactHeightfield,
  buildContours,
  buildDistanceField,
  buildPolyMesh,
  buildPolyMeshDetail,
  buildRegions,
  buildTile,
  calculateGridSize,
  calculateMeshBounds,
  type Box3,
  type CompactHeightfield,
  ContourBuildFlags,
  createHeightfield,
  createNavMesh,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  type NavMesh,
  polyMeshDetailToTileDetailMesh,
  polyMeshToTilePolys,
  rasterizeTriangles,
  WALKABLE_AREA,
} from 'navcat';
import type { SoloNavMeshOptions } from 'navcat/blocks';

/**
 * Builds a one-tile navmesh. `paint` gets the compact heightfield before the regions are built:
 * erode it and mark areas there (erodeWalkableArea, markBoxArea, ...).
 */
export function generateWithAreas(
  positions: ArrayLike<number>,
  indices: ArrayLike<number>,
  o: SoloNavMeshOptions,
  paint: (compactHeightfield: CompactHeightfield) => void,
): NavMesh {
  const ctx = BuildContext.create();
  const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
  markWalkableTriangles(positions, indices, triAreaIds, o.walkableSlopeAngleDegrees);

  const bounds: Box3 = [0, 0, 0, 0, 0, 0];
  calculateMeshBounds(bounds, positions, indices);
  const [width, height] = calculateGridSize([0, 0], bounds, o.cellSize);
  const heightfield = createHeightfield(width, height, bounds, o.cellSize, o.cellHeight);
  rasterizeTriangles(ctx, heightfield, positions, indices, triAreaIds, o.walkableClimbVoxels);
  filterLowHangingWalkableObstacles(heightfield, o.walkableClimbVoxels);
  filterLedgeSpans(heightfield, o.walkableHeightVoxels, o.walkableClimbVoxels);
  filterWalkableLowHeightSpans(heightfield, o.walkableHeightVoxels);

  const compactHeightfield = buildCompactHeightfield(ctx, o.walkableHeightVoxels, o.walkableClimbVoxels, heightfield);
  paint(compactHeightfield);

  buildDistanceField(compactHeightfield);
  buildRegions(ctx, compactHeightfield, o.borderSize, o.minRegionArea, o.mergeRegionArea);
  const contourSet = buildContours(
    ctx,
    compactHeightfield,
    o.maxSimplificationError,
    o.maxEdgeLength,
    ContourBuildFlags.CONTOUR_TESS_WALL_EDGES,
  );
  const polyMesh = buildPolyMesh(ctx, contourSet, o.maxVerticesPerPoly);
  for (let i = 0; i < polyMesh.nPolys; i++) {
    // the plain walkable area becomes area 0; every painted area keeps its id; all polys get flag 1
    if (polyMesh.areas[i] === WALKABLE_AREA) polyMesh.areas[i] = 0;
    polyMesh.flags[i] = 1;
  }
  const polyMeshDetail = buildPolyMeshDetail(ctx, polyMesh, compactHeightfield, o.detailSampleDistance, o.detailSampleMaxError);

  const navMesh = createNavMesh();
  navMesh.tileWidth = polyMesh.bounds[3] - polyMesh.bounds[0];
  navMesh.tileHeight = polyMesh.bounds[5] - polyMesh.bounds[2];
  navMesh.origin[0] = polyMesh.bounds[0];
  navMesh.origin[1] = polyMesh.bounds[1];
  navMesh.origin[2] = polyMesh.bounds[2];
  const tilePolys = polyMeshToTilePolys(polyMesh);
  const tileDetailMesh = polyMeshDetailToTileDetailMesh(tilePolys.polys, polyMeshDetail);
  addTile(
    navMesh,
    buildTile({
      bounds: polyMesh.bounds,
      vertices: tilePolys.vertices,
      polys: tilePolys.polys,
      detailMeshes: tileDetailMesh.detailMeshes,
      detailVertices: tileDetailMesh.detailVertices,
      detailTriangles: tileDetailMesh.detailTriangles,
      tileX: 0,
      tileY: 0,
      tileLayer: 0,
      cellSize: o.cellSize,
      cellHeight: o.cellHeight,
      walkableHeight: o.walkableHeightWorld,
      walkableRadius: o.walkableRadiusWorld,
      walkableClimb: o.walkableClimbWorld,
    }),
  );
  return navMesh;
}
