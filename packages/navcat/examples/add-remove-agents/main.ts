// Agents spawn at a gate, leave at an exit, and halt on resetMoveTarget
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, marker, PALETTE, PINK, LIME } from '../../shared/draw.ts';
import { level as makeLevel, pillar, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 24, 14],
    hint: 'Agents appear at the lime gate and leave at the pink exit. "Halt" stops everyone with resetMoveTarget; "Go" sends them on.',
  });
  const level = makeLevel([slab(26, 14), pillar(1, 2, -2, 1.5), pillar(1, 2, 2, -1.5), pillar(1, 2, 5, 2.5)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const gate: Vec3 = [-11, 0, 0];
  const exit: Vec3 = [11, 0, 0];
  stage.add(marker(LIME, 0.25, gate));
  stage.add(marker(PINK, 0.25, exit));
  const people = crowd.create(0.4);
  const bodies = new Map<string, ReturnType<typeof agentBody>>();
  const nearest = createFindNearestPolyResult();
  let halted = false;
  let spawned = 0;

  const send = (id: string): void => {
    findNearestPoly(nearest, navMesh, exit, [1, 2, 1], DEFAULT_QUERY_FILTER);
    crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };
  const spawn = (): void => {
    if (bodies.size >= 24) return;
    const id = crowd.addAgent(people, navMesh, [gate[0], 0, (Math.random() - 0.5) * 8] as Vec3, {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 2.4 + (spawned % 3) * 0.5,
      collisionQueryRange: 2.5,
      separationWeight: 1.5,
      updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    bodies.set(id, stage.add(agentBody(0.35, 1.3, PALETTE[spawned++ % PALETTE.length]!)));
    if (!halted) send(id);
  };
  const halt = (): void => {
    halted = true;
    for (const id of bodies.keys()) crowd.resetMoveTarget(people, id);
  };
  const go = (): void => {
    halted = false;
    for (const id of bodies.keys()) send(id);
  };

  stage.every(700, spawn);
  if (stage.preview) {
    stage.every(7000, halt);
    stage.every(7000, () => stage.after(2000, go));
  } else {
    stage.button('Halt', halt);
    stage.button('Go', go);
  }

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    for (const [id, body] of bodies) {
      const agent = people.agents[id]!;
      body.position.set(...agent.position);
      face(body, agent.velocity);
      if (!halted && crowd.isAgentAtTarget(people, id, 0.9)) {
        crowd.removeAgent(people, id);
        stage.drop(body);
        bodies.delete(id);
      }
    }
    stage.say(`${bodies.size} agents in the crowd, ${halted ? 'halted' : 'walking'}`);
  });
  return stage.dispose;
};

export default mount;
