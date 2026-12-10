// addOffMeshConnection and removeOffMeshConnection at runtime
import {
  addOffMeshConnection,
  DEFAULT_QUERY_FILTER,
  findPath,
  isOffMeshConnectionConnected,
  OffMeshConnectionDirection,
  removeOffMeshConnection,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshOffMeshConnectionsHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { ORANGE, pathLine } from '../../shared/draw.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [1, 18.9, 15.3],
    target: [1, 0, 0],
    spin: 0.04,
    hint: 'Add the hops one at a time: once the first two are in, the west platform reaches the east one. The last hop starts and ends in thin air.',
  });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // The hops to add in turn, and a last one whose ends are over the void between the platforms.
  const hops: [Vec3, Vec3][] = [level.hops[1]!, level.hops[0]!, level.hops[2]!, level.hops[3]!, level.hops[4]!, [[1.5, 0, -0.2], [8, 1.4, 3.5]]];
  const ids: number[] = [];
  let helper: DebugObject | null = null;

  const refresh = (): void => {
    stage.drop(helper);
    helper = stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));
    const connected = ids.filter((id) => isOffMeshConnectionConnected(navMesh, id)).length;
    const last = ids.at(-1);
    const lastState = last === undefined ? '' : isOffMeshConnectionConnected(navMesh, last) ? `; the last is connected` : '; the last is NOT connected: no polygon within its radius';
    stage.say(`${ids.length} connections added, ${connected} connected${lastState}`);
    // west platform to east platform: possible once the chain of hops is complete
    stage.drop(route);
    const result = findPath(navMesh, [-7, 0, -5], [9, 1.4, -3], [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
    route = stage.add(pathLine(result.success ? result.path.map((p) => p.position) : [], ORANGE, 0.07, 0.15));
  };
  let route = stage.add(pathLine([]));

  const add = (): void => {
    const hop = hops[ids.length];
    if (!hop) return;
    ids.push(
      addOffMeshConnection(navMesh, {
        start: hop[0],
        end: hop[1],
        radius: 0.5,
        direction: OffMeshConnectionDirection.BIDIRECTIONAL,
        flags: 1,
        area: 0,
      }),
    );
    refresh();
  };
  const removeLast = (): void => {
    const id = ids.pop();
    if (id === undefined) return;
    removeOffMeshConnection(navMesh, id);
    refresh();
  };

  refresh();
  const addButton = stage.button('Add the next connection', add);
  stage.button('Remove the last one', removeLast);
  // a card adds all six, then takes them away again
  if (!addButton) stage.every(1200, (i) => (i % 14 < 6 ? add() : i % 14 < 12 ? removeLast() : undefined));
  return stage.dispose;
};

export default mount;
