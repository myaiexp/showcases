// createNavMeshLinksHelper draws the polygon graph the search walks
import { generateTiledNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshLinksHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { polyCount, tileOutlines } from '../../shared/g-props.ts';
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

  // The links live on the navmesh nodes: every polygon node lists the links to its neighbours.
  const polys = polyCount(navMesh);
  const links = Object.values(navMesh.links).filter((l) => l.allocated).length;
  const helper: DebugObject = stage.show(createNavMeshLinksHelper(navMesh));
  stage.say(`${links} links between ${polys} polygons in ${tiles.length} tiles`);

  const toggle = stage.toggle('Show the helper', { checked: true, onChange: (on) => (helper.object.visible = on) });
  // on a card the helper blinks, so the plain navmesh shows half the time
  if (!toggle) stage.every(1800, (i) => (helper.object.visible = i % 2 === 0));
  return stage.dispose;
};

export default mount;
