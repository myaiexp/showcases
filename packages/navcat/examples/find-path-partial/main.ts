// A cut-off goal: findPath stops at the nearest reachable point
import { DEFAULT_QUERY_FILTER, findPath, FindNodePathResultFlags, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { lineSet } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22, 17],
    hint: 'Click an island for the goal. The start sits on the left; no island touches another.',
  });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const start: Vec3 = [-7, 0, -5];
  stage.add(marker(LIME, 0.22, start));
  const goalPin = stage.add(marker(PINK));
  let drawn = stage.add(pathLine([]));

  // findPath never fails for a cut-off goal: it returns the way to the closest reachable point
  // and says so in nodePathFlags.
  const halfExtents: Vec3 = [1, 2, 1];
  const setGoal = (goal: Vec3): void => {
    const result = findPath(navMesh, start, goal, halfExtents, DEFAULT_QUERY_FILTER);
    const partial = (result.nodePathFlags & FindNodePathResultFlags.PARTIAL_PATH) !== 0;
    stage.drop(drawn);
    const points = result.path.map((p) => p.position);
    drawn = stage.add(pathLine(points, partial ? ORANGE : LIME, 0.09));
    if (partial && points.length) drawn.add(lineSet([points[points.length - 1]!, result.endPosition], PINK, 0.3));
    goalPin.position.set(...result.endPosition);
    stage.say(
      !result.success
        ? 'findPath: no path'
        : partial
          ? `PARTIAL_PATH: the goal is cut off, the path ends ${points.length} points in, at the closest reachable point`
          : 'COMPLETE_PATH: the goal is reachable',
    );
  };

  const goals: Vec3[] = [[-6, 0, -3], [1.5, 0.6, -5], [9, 1.4, -3], [1.5, 0, 4.5], [-7, 1, 4.5]];
  setGoal(goals[1]!);
  if (stage.preview) {
    let i = 1;
    stage.every(2300, () => setGoal(goals[++i % goals.length]!));
  } else {
    stage.pick(level.meshes, (p) => setGoal(p));
  }
  return stage.dispose;
};

export default mount;
