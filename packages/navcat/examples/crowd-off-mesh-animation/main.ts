// Off-mesh jumps animated by hand, then completeOffMeshConnection
import {
  addOffMeshConnection,
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  OffMeshConnectionDirection,
  type Vec3,
} from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshOffMeshConnectionsHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { islands } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const JUMP_SECONDS = 0.7;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 22, 17], hint: 'Agents hop between islands with a jump arc drawn by this example, not by the crowd.' });
  const level = islands();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.3 }));
  for (const [start, end] of level.hops) {
    addOffMeshConnection(navMesh, { start, end, radius: 0.5, direction: OffMeshConnectionDirection.BIDIRECTIONAL, flags: 1, area: 0 });
  }
  stage.show(createNavMeshHelper(navMesh));
  stage.show(createNavMeshOffMeshConnectionsHelper(navMesh));

  const rand = mulberry32(19);
  const people = crowd.create(0.4);
  const nearest = createFindNearestPolyResult();
  const walkers: { id: string; body: ReturnType<typeof agentBody> }[] = [];
  const retarget = (id: string): void => {
    findNearestPoly(nearest, navMesh, findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };
  for (let i = 0; i < 6; i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
    const id = crowd.addAgent(people, navMesh, start, {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 3,
      collisionQueryRange: 2.5,
      separationWeight: 1,
      updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION | crowd.CrowdUpdateFlags.ANTICIPATE_TURNS,
      queryFilter: DEFAULT_QUERY_FILTER,
      autoTraverseOffMeshConnections: false, // the example animates the jump
    });
    walkers.push({ id, body: stage.add(agentBody(0.35, 1.3, PALETTE[i]!)) });
    retarget(id);
  }

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    let jumping = 0;
    for (const w of walkers) {
      const agent = people.agents[w.id]!;
      const jump = agent.offMeshAnimation;
      if (agent.state === crowd.AgentState.OFFMESH && jump) {
        // the crowd only hands over the start and end; time, arc and landing are ours
        jump.t = Math.min(1, jump.t + dt / JUMP_SECONDS);
        const s = jump.startPosition;
        const e = jump.endPosition;
        const arc = Math.sin(jump.t * Math.PI) * 1.4;
        w.body.position.set(s[0] + (e[0] - s[0]) * jump.t, s[1] + (e[1] - s[1]) * jump.t + arc, s[2] + (e[2] - s[2]) * jump.t);
        face(w.body, [e[0] - s[0], 0, e[2] - s[2]]);
        jumping++;
        if (jump.t >= 1) crowd.completeOffMeshConnection(people, w.id);
        continue;
      }
      w.body.position.set(...agent.position);
      face(w.body, agent.velocity);
      if (crowd.isAgentAtTarget(people, w.id, 0.8) || agent.targetState === crowd.AgentTargetState.FAILED) retarget(w.id);
    }
    stage.say(jumping ? `${jumping} agents mid-jump (state OFFMESH)` : 'walking; jumps start when a corridor crosses a connection');
  });
  return stage.dispose;
};

export default mount;
