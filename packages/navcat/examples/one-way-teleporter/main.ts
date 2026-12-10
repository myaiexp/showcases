// A START_TO_END off-mesh connection that cannot be crossed back
import {
  addOffMeshConnection,
  DEFAULT_QUERY_FILTER,
  findPath,
  FindNodePathResultFlags,
  OffMeshConnectionDirection,
  type Vec3,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshOffMeshConnectionsHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, LIME, ORANGE, pathLine, PINK } from '../../shared/draw.ts';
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

  // A jump from the middle platform down the stairs of platforms to the east one, and not back.
  const [start, end] = level.hops[1]!;
  addOffMeshConnection(navMesh, {
    start,
    end,
    radius: 0.5,
    direction: OffMeshConnectionDirection.START_TO_END,
    flags: 1,
    area: 0,
  });
  stage.show(createNavMeshOffMeshConnectionsHelper(navMesh)); // the arrow shows the way, a red ring marks the end

  const middle: Vec3 = [1.5, 0.6, -5];
  const east: Vec3 = [9, 1.4, -3];
  const trip = (from: Vec3, to: Vec3): { points: Vec3[]; complete: boolean } => {
    const result = findPath(navMesh, from, to, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
    // success is true even when the goal is cut off: only PARTIAL_PATH says the route stops short
    const complete = result.success && (result.nodePathFlags & FindNodePathResultFlags.PARTIAL_PATH) === 0;
    return { points: result.success ? result.path.map((p) => p.position) : [], complete };
  };
  const forward = trip(middle, east);
  const backward = trip(east, middle);
  stage.add(pathLine(forward.points, ORANGE, 0.07, 0.15));
  stage.add(pathLine(backward.points, 0x8a8f99, 0.05, 0.3));
  stage.add(agentBody(0.2, 0.6, LIME)).position.set(...middle);
  stage.add(agentBody(0.2, 0.6, PINK)).position.set(...east);
  stage.say(
    `middle to east: ${forward.complete ? 'complete' : 'blocked'}; east to middle: ${backward.complete ? 'complete' : 'blocked, it stops short (grey)'}`,
  );

  // A walker takes the one-way trip, then starts over.
  const walker = stage.add(agentBody(0.35, 1.2, ORANGE));
  let travelled = 0;
  stage.tick((dt) => {
    travelled += dt * 3;
    const p = pointAlong(forward.points, travelled);
    const [px, pz] = [walker.position.x, walker.position.z];
    walker.position.set(...p);
    face(walker, [p[0] - px, 0, p[2] - pz]);
    if (travelled > pathLength(forward.points) + 1) travelled = 0;
  });
  return stage.dispose;
};

export default mount;
