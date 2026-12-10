// Maze runner: A* floods the maze, then a runner sprints the string-pulled path
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createSearchNodesHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { agentBody, marker, ORANGE, pathLine, PINK } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 21, 14],
    spin: 0.04,
    hint: 'Click a corridor to send the runner there. Yellow: every node A* opened on the way.',
  });
  const level = maze(8, 2.4, 3);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const runner = stage.add(agentBody(0.35, 1, ORANGE));
  const goalPin = stage.add(marker(PINK));
  const halfExtents: Vec3 = [1, 1, 1];
  const rand = mulberry32(21);
  let here: Vec3 = [-8.4, 0, -8.4];
  runner.position.set(...here);

  let route: Vec3[] = [];
  let leg = 0;
  let searched: DebugObject | null = null;
  let drawn: THREE.Group | null = null;

  const runTo = (goal: Vec3): void => {
    const result = findPath(navMesh, here, goal, halfExtents, DEFAULT_QUERY_FILTER);
    if (!result.success) return;
    // The search-node pool belongs to this search: draw it before the next query reuses it.
    stage.drop(searched);
    searched = result.nodePath ? stage.show(createSearchNodesHelper(result.nodePath.nodes)) : null;
    stage.drop(drawn);
    route = result.path.map((p) => p.position);
    drawn = stage.add(pathLine(route, ORANGE, 0.07));
    goalPin.position.set(...result.endPosition);
    leg = 1;
    const opened = result.nodePath ? Object.keys(result.nodePath.nodes).length : 0;
    stage.say(`A* opened ${opened} polygons; the straight path has ${route.length} corners`);
  };

  const randomGoal = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position;
  runTo(randomGoal());
  stage.pick(level.meshes, (p) => runTo(p));

  const speed = stage.preview ? 4 : 3.5;
  let rest = 0;
  stage.tick((dt) => {
    if (leg >= route.length) {
      rest += dt;
      if (rest > 0.8) {
        rest = 0;
        runTo(randomGoal());
      }
      return;
    }
    const target = route[leg]!;
    const dx = target[0] - here[0];
    const dy = target[1] - here[1];
    const dz = target[2] - here[2];
    const dist = Math.hypot(dx, dy, dz);
    const step = speed * dt;
    if (dist <= step) {
      here = [...target];
      leg++;
    } else {
      here = [here[0] + (dx / dist) * step, here[1] + (dy / dist) * step, here[2] + (dz / dist) * step];
      runner.rotation.y = Math.atan2(dx, dz);
    }
    runner.position.set(...here);
  });
  return stage.dispose;
};

export default mount;
