// generateTiledNavMesh: one createNavMeshTileHelper per tile
import { generateTiledNavMesh, type TiledNavMeshOptions } from 'navcat/blocks';
import { createNavMeshTileHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { tileOutlines } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 28.3, 20.1],
    spin: 0.08,
    hint: 'Tiles appear one at a time. Their yellow footprints and blue outer edges mark the seams between tiles.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // The solo options plus a tile size, and a border so tiles join up cleanly.
  const cellSize = 0.15;
  const cellHeight = 0.25;
  const walkableRadiusWorld = 0.3;
  const tileSizeVoxels = 48;
  const options: TiledNavMeshOptions = {
    cellSize,
    cellHeight,
    tileSizeVoxels,
    tileSizeWorld: tileSizeVoxels * cellSize,
    walkableRadiusWorld,
    walkableRadiusVoxels: Math.ceil(walkableRadiusWorld / cellSize),
    walkableClimbWorld: 0.5,
    walkableClimbVoxels: Math.ceil(0.5 / cellHeight),
    walkableHeightWorld: 2.0,
    walkableHeightVoxels: Math.ceil(2.0 / cellHeight),
    walkableSlopeAngleDegrees: 45,
    borderSize: Math.ceil(walkableRadiusWorld / cellSize) + 3,
    minRegionArea: 8,
    mergeRegionArea: 20,
    maxSimplificationError: 1.3,
    maxEdgeLength: 12,
    maxVerticesPerPoly: 5,
    detailSampleDistance: cellSize * 6,
    detailSampleMaxError: cellHeight,
  };

  const { navMesh } = generateTiledNavMesh({ positions, indices }, options);
  const tiles = Object.values(navMesh.tiles);
  stage.add(tileOutlines(navMesh));

  // One helper per tile, revealed in turn; the full view shows them all at once.
  const shown: DebugObject[] = [];
  const reveal = (count: number): void => {
    while (shown.length) stage.drop(shown.pop());
    for (const tile of tiles.slice(0, count)) shown.push(stage.show(createNavMeshTileHelper(tile)));
    stage.say(`${count} of ${tiles.length} tiles (${tileSizeVoxels} voxels = ${options.tileSizeWorld.toFixed(1)} m each)`);
  };
  if (stage.preview) stage.every(450, (i) => reveal(Math.min((i % (tiles.length + 3)) + 1, tiles.length)));
  else reveal(tiles.length);
  return stage.dispose;
};

export default mount;
