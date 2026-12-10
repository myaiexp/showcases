// Builds one navmesh tile: the static level plus crates rasterized as boxes
import {
  BuildContext,
  buildCompactHeightfield,
  buildContours,
  buildDistanceField,
  buildPolyMesh,
  buildPolyMeshDetail,
  buildRegions,
  buildTile,
  ContourBuildFlags,
  createHeightfield,
  erodeWalkableArea,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  markWalkableTriangles,
  NULL_AREA,
  type Box3,
  type NavMeshTile,
  polyMeshDetailToTileDetailMesh,
  polyMeshToTilePolys,
  rasterizeBox,
  rasterizeTriangles,
  type Vec3,
  WALKABLE_AREA,
} from 'navcat';

export const cellSize = 0.2;
export const cellHeight = 0.2;
export const tileSizeVoxels = 24;
export const tileSizeWorld = tileSizeVoxels * cellSize;
const walkableRadiusWorld = 0.3;
const walkableHeightWorld = 1.8;
const walkableClimbWorld = 0.4;
const walkableRadiusVoxels = Math.ceil(walkableRadiusWorld / cellSize);
const walkableHeightVoxels = Math.ceil(walkableHeightWorld / cellHeight);
const walkableClimbVoxels = Math.ceil(walkableClimbWorld / cellHeight);
// tiles read geometry this far past their edges, so neighbouring tiles join up
const borderSize = walkableRadiusVoxels + 3;

export interface Crate {
  center: Vec3;
  half: Vec3;
}

/** The static level's triangles, already marked walkable or not. */
export interface StaticInput {
  positions: ArrayLike<number>;
  indices: ArrayLike<number>;
  triAreaIds: Uint8Array;
}

export function markStatic(positions: ArrayLike<number>, indices: ArrayLike<number>): StaticInput {
  const triAreaIds = new Uint8Array(indices.length / 3);
  markWalkableTriangles(positions, indices, triAreaIds, 45);
  return { positions, indices, triAreaIds };
}

/** The README's pipeline for one tile, with each crate rasterized as an unwalkable solid. */
export function buildCrateTile(input: StaticInput, crates: Crate[], origin: Vec3, tileX: number, tileY: number): NavMeshTile | null {
  const ctx = BuildContext.create();
  const pad = borderSize * cellSize;
  const bounds: Box3 = [
    origin[0] + tileX * tileSizeWorld - pad,
    origin[1] - 1,
    origin[2] + tileY * tileSizeWorld - pad,
    origin[0] + (tileX + 1) * tileSizeWorld + pad,
    origin[1] + 8,
    origin[2] + (tileY + 1) * tileSizeWorld + pad,
  ];
  const size = tileSizeVoxels + borderSize * 2;
  const heightfield = createHeightfield(size, size, bounds, cellSize, cellHeight);
  rasterizeTriangles(ctx, heightfield, input.positions, input.indices, input.triAreaIds, walkableClimbVoxels);
  for (const crate of crates) {
    const halfEdges: Vec3[] = [
      [crate.half[0], 0, 0],
      [0, crate.half[1], 0],
      [0, 0, crate.half[2]],
    ];
    rasterizeBox(heightfield, crate.center, halfEdges, NULL_AREA, walkableClimbVoxels, ctx);
  }
  filterLowHangingWalkableObstacles(heightfield, walkableClimbVoxels);
  filterLedgeSpans(heightfield, walkableHeightVoxels, walkableClimbVoxels);
  filterWalkableLowHeightSpans(heightfield, walkableHeightVoxels);

  const chf = buildCompactHeightfield(ctx, walkableHeightVoxels, walkableClimbVoxels, heightfield);
  erodeWalkableArea(walkableRadiusVoxels, chf);
  buildDistanceField(chf);
  buildRegions(ctx, chf, borderSize, 8, 20);
  const contours = buildContours(ctx, chf, 1.3, 12, ContourBuildFlags.CONTOUR_TESS_WALL_EDGES);
  const polyMesh = buildPolyMesh(ctx, contours, 5);
  if (polyMesh.nPolys === 0) return null;
  for (let i = 0; i < polyMesh.nPolys; i++) {
    if (polyMesh.areas[i] === WALKABLE_AREA) polyMesh.areas[i] = 0;
    if (polyMesh.areas[i] === 0) polyMesh.flags[i] = 1;
  }
  const detail = buildPolyMeshDetail(ctx, polyMesh, chf, cellSize * 6, cellHeight);
  const tilePolys = polyMeshToTilePolys(polyMesh);
  const tileDetail = polyMeshDetailToTileDetailMesh(tilePolys.polys, detail);
  return buildTile({
    bounds: polyMesh.bounds,
    vertices: tilePolys.vertices,
    polys: tilePolys.polys,
    detailMeshes: tileDetail.detailMeshes,
    detailVertices: tileDetail.detailVertices,
    detailTriangles: tileDetail.detailTriangles,
    tileX,
    tileY,
    tileLayer: 0,
    cellSize,
    cellHeight,
    walkableHeight: walkableHeightWorld,
    walkableRadius: walkableRadiusWorld,
    walkableClimb: walkableClimbWorld,
  });
}
