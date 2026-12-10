// Ladders as vertical off-mesh connections that a walker climbs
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
import { agentBody, face, marker, ORANGE, pathLine, YELLOW } from '../../shared/draw.ts';
import { ladderYard, LADDERS } from '../../shared/g-levels.ts';
import { ladderMesh } from '../../shared/g-props.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const WALK_SPEED = 3.2;
const CLIMB_SPEED = 1.1;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 17.7, 16.5],
    spin: 0.04,
    hint: 'Click the floor, the platform or the tower top: the walker climbs a ladder wherever the route needs one.',
  });
  const level = ladderYard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // A ladder is a bidirectional connection from the foot of the wall to the top edge.
  for (const ladder of LADDERS) {
    addOffMeshConnection(navMesh, {
      start: ladder.from,
      end: ladder.to,
      radius: 0.5,
      direction: OffMeshConnectionDirection.BIDIRECTIONAL,
      flags: 1,
      area: 0,
    });
    stage.add(ladderMesh(ladder.wall, [ladder.wall[0], ladder.to[1], ladder.wall[2]]));
  }
  stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));

  const walker = stage.add(agentBody(0.3, 1.1, ORANGE));
  const pin = stage.add(marker(YELLOW));
  let route = stage.add(pathLine([]));
  let points: Vec3[] = [];
  let times: number[] = []; // seconds at which the walker reaches each point
  let clock = 0;
  let climbing = false;

  const goTo = (target: Vec3): void => {
    const here: Vec3 = [walker.position.x, walker.position.y, walker.position.z];
    const result = findPath(navMesh, here, target, [0.5, 1, 0.5], DEFAULT_QUERY_FILTER);
    points = result.success ? result.path.map((p) => p.position) : [];
    // a leg that rises steeply over a short run is a ladder: slower than walking
    times = [0];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1]!, points[i]!];
      const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const rise = Math.abs(b[1] - a[1]);
      const ladder = rise > 0.8 && run < 1.6;
      times.push(times[i - 1]! + (ladder ? rise / CLIMB_SPEED : Math.hypot(run, rise) / WALK_SPEED));
    }
    clock = 0;
    pin.position.set(...target);
    stage.drop(route);
    route = stage.add(pathLine(points, YELLOW, 0.05, 0.1));
  };

  walker.position.set(-8, 0, -5);
  const TARGETS: Vec3[] = [[5, 3, -3], [-5, 1.6, 3], [-8, 0, -4], [3, 3, -4.5]];
  let next = 0;
  goTo(TARGETS[next++]!);
  stage.pick(level.meshes, (p) => goTo(p));

  stage.tick((dt) => {
    if (points.length < 2) return;
    clock += dt;
    const end = times[times.length - 1]!;
    if (clock > end + 1.2) {
      goTo(TARGETS[next++ % TARGETS.length]!);
      return;
    }
    let i = 1;
    while (i < times.length - 1 && times[i]! < clock) i++;
    const [a, b] = [points[i - 1]!, points[i]!];
    const t = Math.min(1, Math.max(0, (clock - times[i - 1]!) / Math.max(1e-6, times[i]! - times[i - 1]!)));
    walker.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    climbing = Math.abs(b[1] - a[1]) > 0.8 && Math.hypot(b[0] - a[0], b[2] - a[2]) < 1.6 && t > 0 && t < 1;
    if (!climbing) face(walker, [b[0] - a[0], 0, b[2] - a[2]]);
    stage.say(climbing ? 'climbing a ladder (an off-mesh connection)' : 'walking the navmesh');
  });
  return stage.dispose;
};

export default mount;
