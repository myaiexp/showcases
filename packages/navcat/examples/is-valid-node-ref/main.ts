// isValidNodeRef: refs go stale across removeTile and addTile
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  getTileAt,
  isValidNodeRef,
  removeTile,
  addTile,
  worldToTilePosition,
  type NavMeshTile,
  type NodeRef,
  type Vec3,
} from 'navcat';
import { generateTiledNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Dots are node refs saved earlier: green while isValidNodeRef says yes, red once stale. Step through remove, add back, refresh.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(48));
  let helper: DebugObject = stage.show(createNavMeshHelper(navMesh));
  const redraw = (): void => {
    stage.drop(helper);
    helper = stage.show(createNavMeshHelper(navMesh));
  };

  // refs saved when the samples were found: they are what goes stale
  const rand = mulberry32(40);
  const samples: { ref: NodeRef; position: Vec3 }[] = [];
  for (let i = 0; i < 40; i++) {
    const r = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    if (r.success) samples.push({ ref: r.nodeRef, position: r.position.slice() as Vec3 });
  }
  let dots = stage.add(dot([0, 0, 0]));
  const paint = (): void => {
    stage.drop(dots);
    dots = stage.add(dot([0, -9, 0]));
    let valid = 0;
    for (const s of samples) {
      const ok = isValidNodeRef(navMesh, s.ref);
      if (ok) valid++;
      dots.add(dot(s.position, ok ? 0x4fe36a : 0xff3b3b, 0.2));
    }
    stage.say(`${valid} of ${samples.length} saved refs are valid`);
  };

  let removed: NavMeshTile | null = null;
  let turn = 0;
  const pickTile = (): NavMeshTile | undefined => {
    const s = samples[(turn++ * 7) % samples.length]!;
    const xy: [number, number] = [0, 0];
    worldToTilePosition(xy, navMesh, s.position);
    return getTileAt(navMesh, xy[0], xy[1], 0);
  };
  const remove = (): void => {
    if (removed) return;
    const tile = pickTile();
    if (!tile) return;
    removeTile(navMesh, tile.tileX, tile.tileY, tile.tileLayer);
    removed = tile;
    redraw();
    paint();
  };
  const addBack = (): void => {
    if (!removed) return;
    addTile(navMesh, removed); // the same geometry, but a new tile sequence number
    removed = null;
    redraw();
    paint();
  };
  const refresh = (): void => {
    const near = createFindNearestPolyResult();
    for (const s of samples) {
      findNearestPoly(near, navMesh, s.position, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
      if (near.success) s.ref = near.nodeRef;
    }
    paint();
  };
  paint();

  if (stage.preview) {
    let phase = 0;
    stage.every(1800, () => {
      [remove, addBack, refresh][phase++ % 3]!();
    });
  } else {
    stage.button('Remove a tile', remove);
    stage.button('Add it back', addBack);
    stage.button('Re-resolve refs', refresh);
  }
  return stage.dispose;
};

export default mount;
