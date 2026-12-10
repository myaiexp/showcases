// agent.boundary: the wall segments each agent knows about
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Each agent keeps a few nearby wall segments in agent.boundary, drawn in its own colour, to avoid walls as well as people.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(15);
  const people = crowd.create(0.4);
  const nearest = createFindNearestPolyResult();
  type Walker = { id: string; body: ReturnType<typeof agentBody>; walls: ReturnType<typeof pathLine>; color: number };
  const walkers: Walker[] = [];
  const retarget = (id: string): void => {
    const p = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position;
    findNearestPoly(nearest, navMesh, p, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };
  for (let i = 0; i < 4; i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
    const id = crowd.addAgent(people, navMesh, start, {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 2.6,
      collisionQueryRange: 3,
      separationWeight: 1.5,
      updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    walkers.push({ id, body: stage.add(agentBody(0.35, 1.3, PALETTE[i * 2]!)), walls: stage.add(pathLine([])), color: PALETTE[i * 2]! });
    retarget(id);
  }

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    let count = 0;
    for (const w of walkers) {
      const agent = people.agents[w.id]!;
      w.body.position.set(...agent.position);
      face(w.body, agent.velocity);
      stage.drop(w.walls);
      w.walls = stage.add(pathLine([]));
      // each segment is [x1, y1, z1, x2, y2, z2]
      for (const { s } of agent.boundary.segments) {
        w.walls.add(pathLine([[s[0], s[1], s[2]], [s[3], s[4], s[5]]], w.color, 0.05, 0.35));
        count++;
      }
      if (crowd.isAgentAtTarget(people, w.id, 0.8)) retarget(w.id);
    }
    stage.say(`${count} boundary segments across ${walkers.length} agents`);
  });
  return stage.dispose;
};

export default mount;
