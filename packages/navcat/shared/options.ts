// The README's quick-start generation options, world sizes turned into voxels
//
// Examples about querying, crowds or filters build their navmesh with
// `generateSoloNavMesh(input, navOptions({ ... }))`; examples about generation write every
// option out themselves.
import type { SoloNavMeshOptions, TiledNavMeshOptions } from 'navcat/blocks';

/** The world-unit knobs an example may change; everything else follows the README's heuristics. */
export interface NavKnobs {
  cellSize?: number;
  cellHeight?: number;
  walkableRadiusWorld?: number;
  walkableHeightWorld?: number;
  walkableClimbWorld?: number;
  walkableSlopeAngleDegrees?: number;
  minRegionArea?: number;
  mergeRegionArea?: number;
  maxSimplificationError?: number;
  maxEdgeLength?: number;
  maxVerticesPerPoly?: number;
  detailSampleDistanceVoxels?: number;
  detailSampleMaxErrorVoxels?: number;
  borderSize?: number;
}

/** The README's "Quick Start" options (human-sized agent, 1 m scale) with `knobs` applied. */
export function navOptions(knobs: NavKnobs = {}): SoloNavMeshOptions {
  const cellSize = knobs.cellSize ?? 0.15;
  const cellHeight = knobs.cellHeight ?? 0.25;
  const walkableRadiusWorld = knobs.walkableRadiusWorld ?? 0.3;
  const walkableHeightWorld = knobs.walkableHeightWorld ?? 2.0;
  const walkableClimbWorld = knobs.walkableClimbWorld ?? 0.5;
  const detailSampleDistanceVoxels = knobs.detailSampleDistanceVoxels ?? 6;
  return {
    cellSize,
    cellHeight,
    walkableRadiusWorld,
    walkableRadiusVoxels: Math.ceil(walkableRadiusWorld / cellSize),
    walkableClimbWorld,
    walkableClimbVoxels: Math.ceil(walkableClimbWorld / cellHeight),
    walkableHeightWorld,
    walkableHeightVoxels: Math.ceil(walkableHeightWorld / cellHeight),
    walkableSlopeAngleDegrees: knobs.walkableSlopeAngleDegrees ?? 45,
    borderSize: knobs.borderSize ?? 0,
    minRegionArea: knobs.minRegionArea ?? 8,
    mergeRegionArea: knobs.mergeRegionArea ?? 20,
    maxSimplificationError: knobs.maxSimplificationError ?? 1.3,
    maxEdgeLength: knobs.maxEdgeLength ?? 12,
    maxVerticesPerPoly: knobs.maxVerticesPerPoly ?? 5,
    detailSampleDistance: detailSampleDistanceVoxels < 0.9 ? 0 : cellSize * detailSampleDistanceVoxels,
    detailSampleMaxError: cellHeight * (knobs.detailSampleMaxErrorVoxels ?? 1),
  };
}

/** navOptions for generateTiledNavMesh: tiles of `tileSizeVoxels` cells with a 3-voxel border. */
export function tiledOptions(tileSizeVoxels = 32, knobs: NavKnobs = {}): TiledNavMeshOptions {
  const solo = navOptions(knobs);
  return {
    ...solo,
    tileSizeVoxels,
    tileSizeWorld: tileSizeVoxels * solo.cellSize,
    borderSize: knobs.borderSize ?? solo.walkableRadiusVoxels + 3,
  };
}
