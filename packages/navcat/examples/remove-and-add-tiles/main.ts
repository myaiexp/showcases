// removeTile and addTile stream tiles around a wandering player
import { addTile, removeTile, type NavMeshTile } from 'navcat';
import { generateTiledNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, PINK, ring } from '../../shared/draw.ts';
import { tileOutlines } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { tiledOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30.7, 21.2],
    spin: 0.04,
    hint: 'Click the courtyard to move the player: tiles inside the ring are in the navmesh, the rest are removed.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // Generate every tile once and keep them; streaming only adds and removes them from the navmesh.
  const { navMesh } = generateTiledNavMesh({ positions, indices }, tiledOptions(32));
  const tiles: NavMeshTile[] = Object.values(navMesh.tiles);
  stage.add(tileOutlines(navMesh));

  let radius = 7;
  const player = stage.add(agentBody(0.4, 1.4, PINK));
  const zone = stage.add(ring(7, PINK, 0.08)); // drawn 7 m wide, scaled to the radius
  zone.position.y = 0.1;
  const centreOf = (t: NavMeshTile): [number, number] => [(t.bounds[0] + t.bounds[3]) / 2, (t.bounds[2] + t.bounds[5]) / 2];
  const loaded = new Set<NavMeshTile>(tiles);

  let helper: DebugObject | null = null;
  let polys = 0;
  const stream = (): void => {
    let changed = false;
    for (const tile of tiles) {
      const [cx, cz] = centreOf(tile);
      const near = Math.hypot(cx - player.position.x, cz - player.position.z) < radius;
      if (near && !loaded.has(tile)) {
        addTile(navMesh, tile);
        loaded.add(tile);
        changed = true;
      } else if (!near && loaded.has(tile)) {
        removeTile(navMesh, tile.tileX, tile.tileY, tile.tileLayer);
        loaded.delete(tile);
        changed = true;
      }
    }
    if (!changed && helper) return;
    stage.drop(helper);
    helper = stage.show(createNavMeshHelper(navMesh));
    polys = [...loaded].reduce((n, t) => n + t.polys.length, 0);
    stage.say(`${loaded.size} of ${tiles.length} tiles loaded, ${polys} polygons`);
  };

  // the player circles the yard by itself; a click sends it to a new spot
  let target: [number, number] | null = null;
  stage.pick(level.meshes, (p) => (target = [p[0], p[2]]));
  stage.tick((_dt, t) => {
    if (!target) player.position.set(Math.cos(t * 0.35) * 7, 0, Math.sin(t * 0.35) * 7);
    else player.position.set(player.position.x + (target[0] - player.position.x) * 0.06, 0, player.position.z + (target[1] - player.position.z) * 0.06);
    zone.position.set(player.position.x, 0.1, player.position.z);
    stream();
  });
  stage.slider('streaming radius', {
    min: 3, max: 14, step: 0.5, value: radius, format: (v) => `${v} m`,
    onInput: (v) => {
      radius = v;
      zone.scale.setScalar(v / 7);
    },
  });
  stream();
  return stage.dispose;
};

export default mount;
