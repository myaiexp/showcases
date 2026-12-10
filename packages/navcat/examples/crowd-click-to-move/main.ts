// A squad that walks to wherever you click, found through requestMoveTarget
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, marker, PALETTE, PINK } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Click the plaza to send the squad there.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(2);
  const squad = crowd.create(0.4);
  const bodies = new Map<string, ReturnType<typeof agentBody>>();
  for (let i = 0; i < 14; i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
    const id = crowd.addAgent(squad, navMesh, start, {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 2.6 + rand(),
      collisionQueryRange: 2.5,
      separationWeight: 1.5,
      updateFlags:
        crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    bodies.set(id, stage.add(agentBody(0.35, 1.3, PALETTE[i % PALETTE.length]!)));
  }

  // Click: snap the point to the mesh once, then give every agent that polygon and position.
  const pin = stage.add(marker(PINK));
  const nearest = createFindNearestPolyResult();
  const sendAll = (point: Vec3): void => {
    findNearestPoly(nearest, navMesh, point, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    pin.position.set(...nearest.position);
    for (const id of bodies.keys()) crowd.requestMoveTarget(squad, id, nearest.nodeRef, nearest.position);
    stage.say('crowd.requestMoveTarget for every agent');
  };
  sendAll([8, 0, 8]);
  if (stage.preview) {
    stage.every(4500, () => sendAll(findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position));
  } else {
    stage.pick(level.meshes, sendAll);
  }

  stage.tick((dt) => {
    crowd.update(squad, navMesh, dt);
    for (const [id, body] of bodies) {
      const agent = squad.agents[id]!;
      body.position.set(...agent.position);
      face(body, agent.velocity);
    }
  });
  return stage.dispose;
};

export default mount;
