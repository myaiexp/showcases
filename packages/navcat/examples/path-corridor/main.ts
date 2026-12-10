// agent.corridor: the polygons of one agent's path
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, marker, ORANGE, PINK } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { heat } from '../../shared/q-props.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30, 17],
    hint: 'The lit polygons are the agent\'s corridor, from where it stands (blue) to its target (red).',
  });
  const level = maze();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(27);
  const people = crowd.create(0.4);
  const nearest = createFindNearestPolyResult();
  const pin = stage.add(marker(PINK));
  const retarget = (): void => {
    const p = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position;
    findNearestPoly(nearest, navMesh, p, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (!nearest.success) return;
    crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
    pin.position.set(...nearest.position);
  };
  const start: Vec3 = [-8.4, 0, -8.4];
  const id = crowd.addAgent(people, navMesh, start, {
    radius: 0.35,
    height: 1.3,
    maxAcceleration: 9,
    maxSpeed: 3,
    collisionQueryRange: 2.5,
    separationWeight: 1,
    updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OPTIMIZE_VIS,
    queryFilter: DEFAULT_QUERY_FILTER,
  });
  const agent = people.agents[id]!;
  const body = stage.add(agentBody(0.35, 1.3, ORANGE));
  retarget();

  let lit: DebugObject[] = [];
  let key = '';
  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    body.position.set(...agent.position);
    face(body, agent.velocity);
    if (crowd.isAgentAtTarget(people, id, 0.8)) retarget();
    // the corridor is a list of node refs; relight only when it changed
    const path = agent.corridor.path;
    const next = path.join(',');
    if (next === key) return;
    key = next;
    for (const helper of lit) stage.drop(helper);
    lit = path.map((ref, i) => stage.show(createNavMeshPolyHelper(navMesh, ref, heat(0.6 - (i / path.length) * 0.6))));
    stage.say(`agent.corridor.path: ${path.length} polygons`);
  });
  return stage.dispose;
};

export default mount;
