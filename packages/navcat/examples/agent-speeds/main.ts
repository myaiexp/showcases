// maxSpeed and maxAcceleration: eight agents race to one line
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// [maxSpeed, maxAcceleration] per lane
const LANES: [number, number][] = [
  [1.2, 2], [1.8, 4], [2.4, 6], [3, 8], [3.6, 10], [4.2, 14], [4.2, 3], [2, 30],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 28, 16],
    hint: 'Each lane has its own maxSpeed and maxAcceleration. The first and last rows are slow and fast; the last two lanes pair a high speed with low acceleration and the reverse.',
  });
  const level = makeLevel([slab(26, 18)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const people = crowd.create(0.4);
  const ids: string[] = [];
  const bodies: ReturnType<typeof agentBody>[] = [];
  const laneZ = (i: number): number => -7 + i * 2;
  const nearest = createFindNearestPolyResult();
  const startRace = (): void => {
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      agent.position[0] = -11;
      agent.position[2] = laneZ(i);
      agent.velocity[0] = agent.velocity[2] = 0;
      findNearestPoly(nearest, navMesh, [11, 0, laneZ(i)] as Vec3, [1, 2, 1], DEFAULT_QUERY_FILTER);
      crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
    });
  };
  LANES.forEach(([maxSpeed, maxAcceleration], i) => {
    ids.push(
      crowd.addAgent(people, navMesh, [-11, 0, laneZ(i)], {
        radius: 0.35,
        height: 1.3,
        maxAcceleration,
        maxSpeed,
        collisionQueryRange: 2,
        separationWeight: 1,
        updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS,
        queryFilter: DEFAULT_QUERY_FILTER,
      }),
    );
    bodies.push(stage.add(agentBody(0.35, 1.3, PALETTE[i]!)));
  });
  startRace();

  let finished = 0;
  let pause = 0;
  const order: number[] = [];
  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      bodies[i]!.position.set(...agent.position);
      face(bodies[i]!, agent.velocity);
      if (agent.position[0] > 10.4 && !order.includes(i)) order.push(i);
    });
    finished = order.length;
    if (finished === ids.length && (pause += dt) > 2) {
      order.length = 0;
      pause = 0;
      startRace();
    }
    stage.say(order.length ? `finish order, lane by lane: ${order.map((i) => i + 1).join(' ')}` : 'on your marks');
  });
  return stage.dispose;
};

export default mount;
