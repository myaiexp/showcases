// agent.corners: the next few steering corners each agent looks ahead to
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
    hint: 'Each coloured line runs from an agent through the corners in agent.corners, the points it steers toward.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(9);
  const people = crowd.create(0.4);
  const nearest = createFindNearestPolyResult();
  const walkers: { id: string; body: ReturnType<typeof agentBody>; lines: ReturnType<typeof pathLine>; color: number }[] = [];
  const retarget = (id: string): void => {
    const p = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position;
    findNearestPoly(nearest, navMesh, p, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };
  for (let i = 0; i < 5; i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
    const id = crowd.addAgent(people, navMesh, start, {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 2.8,
      collisionQueryRange: 2.5,
      separationWeight: 1.5,
      updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    const color = PALETTE[i]!;
    walkers.push({ id, body: stage.add(agentBody(0.35, 1.3, color)), lines: stage.add(pathLine([])), color });
    retarget(id);
  }

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    for (const w of walkers) {
      const agent = people.agents[w.id]!;
      w.body.position.set(...agent.position);
      face(w.body, agent.velocity);
      stage.drop(w.lines);
      // corners are StraightPathPoints: the first is the nearest bend ahead, then a few more
      w.lines = stage.add(pathLine([agent.position, ...agent.corners.map((c) => c.position)], w.color, 0.04, 0.4));
      if (crowd.isAgentAtTarget(people, w.id, 0.8)) retarget(w.id);
    }
    stage.say(`agent corners: ${walkers.map((w) => people.agents[w.id]!.corners.length).join(', ')}`);
  });
  return stage.dispose;
};

export default mount;
