// A patrol: an agent walks findPath routes between successive random points
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 31, 21] });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(44);
  const body = stage.add(agentBody(0.3, 1.2, ORANGE));
  const pin = stage.add(marker(PINK));
  let route = stage.add(pathLine([]));
  let here: Vec3 = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  let waypoints: Vec3[] = [];
  let legs = 0;
  const speed = 3.2;

  // Pick a random destination, ask findPath for the route, then follow its corner points.
  const nextLeg = (): void => {
    const goal = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    if (!goal.success) return;
    const result = findPath(navMesh, here, goal.position, [0.5, 0.5, 0.5], DEFAULT_QUERY_FILTER);
    if (!result.success) return;
    waypoints = result.path.map((p) => p.position.slice() as Vec3).slice(1);
    pin.position.set(...goal.position);
    stage.drop(route);
    route = stage.add(pathLine([here, ...waypoints], ORANGE, 0.04, 0.12));
    legs++;
    stage.say(`leg ${legs}: ${waypoints.length} corners to the next random point`);
  };
  nextLeg();
  body.position.set(...here);

  stage.tick((dt) => {
    const to = waypoints[0];
    if (!to) return nextLeg();
    const dx = to[0] - here[0];
    const dy = to[1] - here[1];
    const dz = to[2] - here[2];
    const dist = Math.hypot(dx, dy, dz);
    const step = speed * dt;
    if (dist <= step) {
      here = to;
      waypoints.shift();
    } else here = [here[0] + (dx / dist) * step, here[1] + (dy / dist) * step, here[2] + (dz / dist) * step];
    body.position.set(...here);
    face(body, [dx, 0, dz]);
  });
  return stage.dispose;
};

export default mount;
