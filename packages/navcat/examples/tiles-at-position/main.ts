// worldToTilePosition and getTileAt on a tiled navmesh
import {
  DEFAULT_QUERY_FILTER,
  getTileAt,
  queryPolygonsInTile,
  worldToTilePosition,
  type Box3,
  type NodeRef,
  type Vec3,
} from 'navcat';
import { generateTiledNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, createNavMeshTileHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { marker, PINK } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { lineSet, wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Move the pointer: its tile is outlined, and the polygons of that tile within 2 units of it are lit.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(48));
  stage.show(createNavMeshHelper(navMesh));

  // the tile grid, from the navmesh origin and tile size
  const grid: Vec3[] = [];
  for (const tile of Object.values(navMesh.tiles)) {
    const [x0, , z0, x1, , z1] = tile.bounds;
    grid.push([x0, 0, z0], [x1, 0, z0], [x1, 0, z0], [x1, 0, z1], [x1, 0, z1], [x0, 0, z1], [x0, 0, z1], [x0, 0, z0]);
  }
  stage.add(lineSet(grid, 0x6b7a99, 0.05));

  const probe = stage.add(marker(PINK, 0.16));
  const mouse: Vec3 = [3, 0, 3];
  const tilePos: [number, number] = [0, 0];
  let tileHelper: DebugObject | null = null;
  let lit: DebugObject[] = [];
  let key = '';

  stage.tick((_dt, t) => {
    const [x, z] = stage.preview ? wander(t, 11, 11, 0, 0.3) : [mouse[0], mouse[2]];
    const p: Vec3 = [x, 0, z];
    probe.position.set(...p);
    worldToTilePosition(tilePos, navMesh, p);
    const tile = getTileAt(navMesh, tilePos[0], tilePos[1], 0);
    const bounds: Box3 = [x - 2, -1, z - 2, x + 2, 3, z + 2];
    const refs: NodeRef[] = [];
    if (tile) queryPolygonsInTile(refs, navMesh, tile, bounds, DEFAULT_QUERY_FILTER);
    const next = `${tile?.id}|${refs.join(',')}`;
    if (next === key) return;
    key = next;
    stage.drop(tileHelper);
    for (const h of lit) stage.drop(h);
    tileHelper = tile ? stage.show(createNavMeshTileHelper(tile)) : null;
    lit = refs.slice(0, 40).map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [1, 0.8, 0.2])));
    stage.say(tile ? `tile (${tilePos[0]}, ${tilePos[1]}): ${refs.length} polygons near the probe` : `tile (${tilePos[0]}, ${tilePos[1]}): none`);
  });
  stage.hover(level.meshes, (p) => {
    mouse[0] = p[0];
    mouse[2] = p[2];
  });
  return stage.dispose;
};

export default mount;
