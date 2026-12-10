// Rush hour plaza: commuters stream between the four sides, steering round pillars and each other
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 20, 17],
    spin: 0.05,
    hint: 'Click the plaza to call everyone to one spot; drag to orbit.',
  });
  const level = plaza();
  stage.add(level.group);

  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  // Each commuter walks from one side of the plaza to the opposite one, then turns round.
  const rand = mulberry32(11);
  const sideTarget = (side: number): Vec3 => {
    const along = (rand() - 0.5) * 18;
    const edge = 10.5;
    return [[edge, 0, along], [-edge, 0, along], [along, 0, edge], [along, 0, -edge]][side] as Vec3;
  };
  const nearest = createFindNearestPolyResult();
  const halfExtents: Vec3 = [1, 1, 1];
  const goTo = (id: string, p: Vec3): void => {
    findNearestPoly(nearest, navMesh, p, halfExtents, DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };

  const people = crowd.create(0.4);
  const bodies = new Map<string, { body: ReturnType<typeof agentBody>; side: number }>();
  const count = stage.preview ? 26 : 56;
  for (let i = 0; i < count; i++) {
    const side = i % 4;
    const id = crowd.addAgent(people, navMesh, sideTarget(side ^ 1), {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 10,
      maxSpeed: 2 + rand() * 1.4,
      collisionQueryRange: 2.6,
      separationWeight: 1.5,
      updateFlags:
        crowd.CrowdUpdateFlags.ANTICIPATE_TURNS |
        crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE |
        crowd.CrowdUpdateFlags.SEPARATION |
        crowd.CrowdUpdateFlags.OPTIMIZE_VIS |
        crowd.CrowdUpdateFlags.OPTIMIZE_TOPO,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    bodies.set(id, { body: stage.add(agentBody(0.35, 1.3, PALETTE[side * 2]!)), side });
    goTo(id, sideTarget(side));
  }

  stage.pick(level.meshes, (p) => {
    for (const id of bodies.keys()) goTo(id, p);
    stage.say('everyone heads for the clicked spot; arrivals then go back to their routes');
  });

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    for (const [id, entry] of bodies) {
      const agent = people.agents[id]!;
      entry.body.position.set(...agent.position);
      face(entry.body, agent.velocity);
      if (crowd.isAgentAtTarget(people, id, 0.8)) {
        entry.side ^= 1; // east <-> west, south <-> north
        goTo(id, sideTarget(entry.side));
      }
    }
  });
  stage.say(`${count} agents in one crowd: path corridors, local avoidance and separation`);
  return stage.dispose;
};

export default mount;
