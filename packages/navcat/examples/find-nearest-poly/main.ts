// findNearestPoly: a probe snaps to the surface inside its box
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, marker, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { boxFrame, wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'The probe drifts across the courtyard while bobbing from 2 below the floor to 4 above it.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const halfExtents: Vec3 = [1, 1, 1];
  const probe = stage.add(marker(PINK, 0.16));
  let frame = stage.add(boxFrame([0, 0, 0], halfExtents));
  let found = stage.add(dot([0, 0, 0], YELLOW, 0.2));
  let link = stage.add(pathLine([]));
  const nearest = createFindNearestPolyResult();

  stage.tick((_dt, t) => {
    const [x, z] = wander(t, 9, 9, 0, 0.3);
    const y = 1 + 3 * Math.sin(t * 0.9);
    const centre: Vec3 = [x, y, z];
    probe.position.set(x, y - 0.66, z);
    // Only polygons that touch the box centre ± halfExtents are candidates; the closest wins.
    findNearestPoly(nearest, navMesh, centre, halfExtents, DEFAULT_QUERY_FILTER);
    stage.drop(frame);
    frame = stage.add(boxFrame(centre, halfExtents, nearest.success ? 0x4fe36a : 0xff3b3b));
    stage.drop(found);
    stage.drop(link);
    found = stage.add(dot(nearest.position, YELLOW, 0.2));
    found.visible = nearest.success;
    link = stage.add(pathLine(nearest.success ? [centre, nearest.position] : [], YELLOW, 0.02, 0));
    stage.say(nearest.success ? `findNearestPoly: node ${nearest.nodeRef} inside the box` : 'findNearestPoly: nothing inside the box');
  });
  return stage.dispose;
};

export default mount;
