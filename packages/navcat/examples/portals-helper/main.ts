// The portal edges where tiles meet, for the whole navmesh or one tile
import { generateTiledNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshPortalsHelper,
  createNavMeshTilePortalsHelper,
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
    if (tileIndex < 0) {
      shown = stage.show(createNavMeshPortalsHelper(navMesh));
      stage.say(`portals of all ${tiles.length} tiles`);
    } else {
      shown = stage.show(createNavMeshTilePortalsHelper(tiles[tileIndex]!));
      stage.say(`portals of tile ${tileIndex} (x ${tiles[tileIndex]!.tileX}, y ${tiles[tileIndex]!.tileY})`);
    }
  };

  draw(-1);
  const slider = stage.slider('tile', {
    min: -1,
    max: tiles.length - 1,
    step: 1,
    value: -1,
    format: (v) => (v < 0 ? 'all tiles' : `tile ${v}`),
    onInput: draw,
  });
  if (!slider) stage.every(1800, (i) => draw((i % (tiles.length + 1)) - 1));
  return stage.dispose;
};

export default mount;
