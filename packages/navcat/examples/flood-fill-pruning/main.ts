// floodFillNavMesh from a seed: polygons it cannot reach are marked red
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { floodFillNavMesh, generateSoloNavMesh } from 'navcat/blocks';
import {
  createNavMeshHelper,
  createNavMeshPolyHelper,
  type DebugObject,
  getPositionsAndIndices,
} from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker } from '../../shared/draw.ts';
import { rooftops } from '../../shared/g-levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const FLOOR_SEED: Vec3 = [8, 0, 5];
const ROOF_SEED: Vec3 = [-6, 3, -3];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 20.1, 16.5],
    spin: 0.06,
    hint: 'Click anywhere: the flood fill starts there, and every polygon it cannot reach turns red.',
  });
  const level = rooftops();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const seedPin = stage.add(marker(LIME));
  let pruned: DebugObject[] = [];
  const nearest = createFindNearestPolyResult();
  const floodFrom = (seed: Vec3): void => {
    findNearestPoly(nearest, navMesh, seed, [1, 1, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    seedPin.position.set(...nearest.position);

    // Everything the fill reaches from the seed is `reachable`; the rest comes back as `unreachable`.
    const { reachable, unreachable } = floodFillNavMesh(navMesh, [nearest.nodeRef]);

    for (const old of pruned) stage.drop(old);
    pruned = unreachable.map((ref) => stage.show(createNavMeshPolyHelper(navMesh, ref, [1, 0.2, 0.2])));
    stage.say(`${reachable.length} polygons reachable from the seed, ${unreachable.length} unreachable (red)`);
  };

  floodFrom(FLOOR_SEED);
  stage.pick(level.meshes, floodFrom);
  // a card flips the seed between the floor and a rooftop
  if (stage.preview) stage.every(2200, (i) => floodFrom(i % 2 === 0 ? FLOOR_SEED : ROOF_SEED));
  return stage.dispose;
};

export default mount;
