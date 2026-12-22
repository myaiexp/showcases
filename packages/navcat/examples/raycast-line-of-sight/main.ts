// Line of sight: green when raycast reaches t = 1, red at the wall
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, raycast, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, LIME, marker, PINK, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { wander } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Move the pointer to move the pink marker; the lime one wanders on its own.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const watcher = stage.add(marker(LIME));
  const target = stage.add(marker(PINK));
  let drawn = stage.add(pathLine([]));
  const mouse: Vec3 = [8, 0, 8];
  const nearA = createFindNearestPolyResult();
  const nearB = createFindNearestPolyResult();
  const halfExtents: Vec3 = [1, 2, 1];

  stage.tick((_dt, t) => {
    const [ax, az] = wander(t, 8.5, 8.5, 0, 0.25);
    const [bx, bz] = stage.preview ? wander(t, 8.5, 8.5, 3, 0.3) : [mouse[0], mouse[2]];
    findNearestPoly(nearA, navMesh, [ax, 0, az], halfExtents, DEFAULT_QUERY_FILTER);
    findNearestPoly(nearB, navMesh, [bx, 0, bz], halfExtents, DEFAULT_QUERY_FILTER);
    if (!nearA.success || !nearB.success) return;
    watcher.position.set(...nearA.position);
    target.position.set(...nearB.position);
    // The line-of-sight test: does a ray from A along the mesh reach B without leaving it?
    const result = raycast(navMesh, nearA.nodeRef, nearA.position, nearB.position, DEFAULT_QUERY_FILTER);
    const clear = result.t >= 1;
    const a = nearA.position;
    const b = nearB.position;
    const hit: Vec3 = clear ? b : [a[0] + (b[0] - a[0]) * result.t, a[1], a[2] + (b[2] - a[2]) * result.t];
    stage.drop(drawn);
    drawn = stage.add(pathLine([a, hit], clear ? 0x4fe36a : 0xff3b3b, 0.07, 0.25));
    if (!clear) {
      drawn.add(pathLine([hit, b], 0x666666, 0.03, 0.25));
      drawn.add(dot(hit, 0xffffff, 0.14));
    }
    stage.say(clear ? 'raycast: t reached 1, clear line of sight' : `raycast: blocked at t = ${result.t.toFixed(2)}`);
  });
  stage.hover(level.meshes, (p) => {
    mouse[0] = p[0];
    mouse[2] = p[2];
  });
  return stage.dispose;
};

export default mount;
