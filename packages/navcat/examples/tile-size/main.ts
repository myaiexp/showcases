// tileSizeVoxels changed live, the tiled navmesh regenerated
import { generateTiledNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Object3D } from 'three';
import type { Mount } from '@/types.ts';
import { polyCount, tileOutlines } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// The tile sizes the card cycles through; the full view's slider covers the same range.
const SIZES = [128, 96, 64, 48, 32, 24];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 28.3, 20.1],
    spin: 0.05,
    hint: 'Drag the slider: smaller tiles mean more tiles to build, with more seams and more polygons.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  let helper: DebugObject | null = null;
  let seams: Object3D | null = null;
  const regenerate = (tileSizeVoxels: number): void => {
    const started = performance.now();
    // tiledOptions fills in tileSizeWorld and a border from the README's heuristics.
    const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(tileSizeVoxels));
    const ms = performance.now() - started;

    stage.drop(helper);
    stage.drop(seams);
    helper = stage.show(createNavMeshHelper(navMesh));
    seams = stage.add(tileOutlines(navMesh));
    const tiles = Object.keys(navMesh.tiles).length;
    stage.say(`tileSizeVoxels ${tileSizeVoxels}: ${tiles} tiles, ${polyCount(navMesh)} polygons, ${ms.toFixed(0)} ms`);
  };

  regenerate(SIZES[0]!);
  const slider = stage.slider('tileSizeVoxels', { min: 24, max: 128, step: 8, value: SIZES[0]!, onInput: regenerate });
  if (!slider) stage.every(1800, (i) => regenerate(SIZES[i % SIZES.length]!));
  return stage.dispose;
};

export default mount;
