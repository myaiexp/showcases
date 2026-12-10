// getNodeByTileAndPoly: sweep every polygon of a tile in index order
import { getNodeByTileAndPoly } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { heat } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'The sweep visits polygon 0, 1, 2 ... of the tile; the slider sets its pace.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // a solo navmesh is a single tile
  const tile = Object.values(navMesh.tiles)[0]!;
  const count = tile.polys.length;
  let polyIndex = 0;
  let painted: DebugObject[] = [];
  let perTick = stage.preview ? 2 : 1;

  const step = (): void => {
    if (polyIndex >= count) {
      for (const h of painted) stage.drop(h);
      painted = [];
      polyIndex = 0;
    }
    const node = getNodeByTileAndPoly(navMesh, tile, polyIndex);
    painted.push(stage.show(createNavMeshPolyHelper(navMesh, node.ref, heat(0.55 - (polyIndex / count) * 0.55))));
    stage.say(`poly ${polyIndex} of ${count} in tile ${tile.id} is node ${node.index} (ref ${node.ref})`);
    polyIndex++;
  };
  stage.every(70, () => {
    for (let i = 0; i < perTick; i++) step();
  });
  if (!stage.preview) {
    stage.slider('polygons per tick', { min: 1, max: 6, step: 1, value: perTick, onInput: (v) => (perTick = v) });
  }
  return stage.dispose;
};

export default mount;
