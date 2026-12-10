// A BIDIRECTIONAL off-mesh connection lets a walker cross a gap both ways
import {
  addOffMeshConnection,
  DEFAULT_QUERY_FILTER,
  findPath,
  OffMeshConnectionDirection,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshOffMeshConnectionsHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, CYAN, face, ORANGE, pathLine } from '../../shared/draw.ts';
import { pathLength, pointAlong } from '../../shared/g-props.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [1, 18.9, 15.3], target: [1, 0, 0], spin: 0.04 });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // One connection between island 1 and island 2: a bidirectional hop with a 0.5 m radius at each end.
  const [start, end] = level.hops[0]!;
  addOffMeshConnection(navMesh, {
    start,
    end,
    radius: 0.5,
    direction: OffMeshConnectionDirection.BIDIRECTIONAL,
    flags: 1,
    area: 0,
  });
  stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));

  // Ask for the way across in both directions: both succeed.
  const west: Vec3 = [-7, 0, -5];
  const east: Vec3 = [1.5, 0.6, -5];
  const query = (from: Vec3, to: Vec3): Vec3[] => {
    const result = findPath(navMesh, from, to, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
    return result.success ? result.path.map((p) => p.position) : [];
  };
  const there = query(west, east);
  const back = query(east, west);
  stage.add(pathLine(there, ORANGE, 0.06, 0.15));
  stage.add(pathLine(back, CYAN, 0.06, 0.3));
  stage.say(`west to east ${pathLength(there).toFixed(1)} m (orange), east to west ${pathLength(back).toFixed(1)} m (cyan)`);

  // A walker goes there and back along the two routes.
  const walker = stage.add(agentBody(0.35, 1.2, ORANGE));
  let leg = 0;
  let travelled = 0;
  stage.tick((dt) => {
    const route = leg === 0 ? there : back;
    travelled += dt * 3;
    const p = pointAlong(route, travelled);
    const [px, pz] = [walker.position.x, walker.position.z];
    walker.position.set(...p);
    face(walker, [p[0] - px, 0, p[2] - pz]);
    if (travelled > pathLength(route) + 0.8) {
      leg ^= 1;
      travelled = 0;
    }
  });
  return stage.dispose;
};

export default mount;
