// createNavMeshTileHelper draws a single tile, picked by a slider
import { generateTiledNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshTileHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { tileOutlines } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 20.1], spin: 0.06 });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // A tiled navmesh, so there are tile borders for the helper to show.
  const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(40));
  const tiles = Object.values(navMesh.tiles);
  stage.show(createNavMeshHelper(navMesh));
  stage.add(tileOutlines(navMesh, 0x6a7385));

  let shown: DebugObject | null = null;
  const draw = (tileIndex: number): void => {
    stage.drop(shown);
    shown = stage.show(createNavMeshTileHelper(tiles[tileIndex]!));
    stage.say(`tile ${tileIndex} of ${tiles.length}: ${tiles[tileIndex]!.polys.length} polygons, ${tiles[tileIndex]!.detailTriangles.length / 4} detail triangles`);
  };

  draw(0);
  const slider = stage.slider('tile', {
    min: 0,
    max: tiles.length - 1,
    step: 1,
    value: 0,
    format: (v) => (v < 0 ? 'all tiles' : `tile ${v}`),
    onInput: draw,
  });
  if (!slider) stage.every(1800, (i) => draw(i % tiles.length));
  return stage.dispose;
};

export default mount;
