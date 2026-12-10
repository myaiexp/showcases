// The README's solo pipeline, with a hook to mark custom areas before regions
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
  type CompactHeightfield,
  ContourBuildFlags,
  createHeightfield,
  createNavMesh,
  erodeWalkableArea,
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

const cellSize = 0.15;
const cellHeight = 0.2;
const walkableRadiusWorld = 0.3;
const walkableHeightWorld = 1.8;
const walkableClimbWorld = 0.4;

/** Generates a single-tile navmesh; `markAreas` paints area ids on the eroded compact heightfield. */
export function buildWithAreas(
  positions: ArrayLike<number>,
  indices: ArrayLike<number>,
  markAreas: (chf: CompactHeightfield) => void,
): NavMesh {
  const ctx = BuildContext.create();
  const climb = Math.ceil(walkableClimbWorld / cellHeight);
  const height = Math.ceil(walkableHeightWorld / cellHeight);

  const triAreaIds = new Uint8Array(indices.length / 3);
  markWalkableTriangles(positions, indices, triAreaIds, 45);
  const bounds = calculateMeshBounds([0, 0, 0, 0, 0, 0], positions, indices);
  const [w, h] = calculateGridSize([0, 0], bounds, cellSize);
  const heightfield = createHeightfield(w, h, bounds, cellSize, cellHeight);
  rasterizeTriangles(ctx, heightfield, positions, indices, triAreaIds, climb);
  filterLowHangingWalkableObstacles(heightfield, climb);
  filterLedgeSpans(heightfield, height, climb);
  filterWalkableLowHeightSpans(heightfield, height);

  const chf = buildCompactHeightfield(ctx, height, climb, heightfield);
  erodeWalkableArea(Math.ceil(walkableRadiusWorld / cellSize), chf);
  markAreas(chf); // after erosion, before regions: regions never cross an area boundary
  buildDistanceField(chf);
  buildRegions(ctx, chf, 0, 8, 20);
  const contours = buildContours(ctx, chf, 1.3, 12, ContourBuildFlags.CONTOUR_TESS_WALL_EDGES);
  const polyMesh = buildPolyMesh(ctx, contours, 6);
  for (let i = 0; i < polyMesh.nPolys; i++) {
    if (polyMesh.areas[i] === WALKABLE_AREA) polyMesh.areas[i] = 0;
    polyMesh.flags[i] = 1; // every area is walkable by flags; the query filters decide by area
  }
  const detail = buildPolyMeshDetail(ctx, polyMesh, chf, cellSize * 6, cellHeight);
  const tilePolys = polyMeshToTilePolys(polyMesh);
  const tileDetail = polyMeshDetailToTileDetailMesh(tilePolys.polys, detail);

  const navMesh = createNavMesh();
  navMesh.tileWidth = polyMesh.bounds[3] - polyMesh.bounds[0];
  navMesh.tileHeight = polyMesh.bounds[5] - polyMesh.bounds[2];
  navMesh.origin = [polyMesh.bounds[0], polyMesh.bounds[1], polyMesh.bounds[2]];
  addTile(
    navMesh,
    buildTile({
      bounds: polyMesh.bounds,
      vertices: tilePolys.vertices,
      polys: tilePolys.polys,
      detailMeshes: tileDetail.detailMeshes,
      detailVertices: tileDetail.detailVertices,
      detailTriangles: tileDetail.detailTriangles,
      tileX: 0,
      tileY: 0,
      tileLayer: 0,
      cellSize,
      cellHeight,
      walkableHeight: walkableHeightWorld,
      walkableRadius: walkableRadiusWorld,
      walkableClimb: walkableClimbWorld,
    }),
  );
  return navMesh;
}
