// Climbing the tower: a crowd tours three floors by ramps; one route drawn in 3D
import type * as THREE from 'three';
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findPath, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, ORANGE, PALETTE, pathLine } from '../../shared/draw.ts';
import { tower } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// The tour: yard, the deck beneath the top floor, the first floor, the top floor, the lookout bridge.
const STOPS: [string, Vec3][] = [
  ['the yard', [-6, 0, 5]],
  ['the yard', [-6, 0, -7]],
  ['the first floor', [7, 3, 6]],
  ['the top floor', [6, 6, -6]],
  ['the lookout', [-2, 6, -5]],
  ['under the first floor', [5.5, 0, 2]],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [-12, 16, 15],
    target: [1, 2, 0],
    spin: 0.06,
    hint: 'Ramps join three floors; each climber walks the stops in turn. The orange tube is the leader’s route.',
  });
  const level = tower();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableHeightWorld: 1.8 }));
  stage.show(createNavMeshHelper(navMesh));

  // Snap each stop onto the floor it names; a tall query box would pick the floor above or below.
  const nearest = createFindNearestPolyResult();
  const stops = STOPS.map(([name, p]) => {
    findNearestPoly(nearest, navMesh, p, [1, 0.6, 1], DEFAULT_QUERY_FILTER);
    return { name, ref: nearest.nodeRef, position: [...nearest.position] as Vec3, ok: nearest.success };
  }).filter((s) => s.ok);

  const climbers = crowd.create(0.4);
  const legs = new Map<string, number>();
  const bodies = new Map<string, THREE.Object3D>();
  const count = stage.preview ? 8 : 12;
  for (let i = 0; i < count; i++) {
    const at = stops[i % stops.length]!;
    const id = crowd.addAgent(climbers, navMesh, [...at.position], {
      radius: 0.3,
      height: 1.2,
      maxAcceleration: 9,
      maxSpeed: 2.2,
      collisionQueryRange: 2,
      separationWeight: 1.2,
      updateFlags:
        crowd.CrowdUpdateFlags.ANTICIPATE_TURNS |
        crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE |
        crowd.CrowdUpdateFlags.SEPARATION |
        crowd.CrowdUpdateFlags.OPTIMIZE_VIS,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    bodies.set(id, stage.add(agentBody(0.3, 1.2, i === 0 ? ORANGE : PALETTE[1 + (i % (PALETTE.length - 1))]!)));
    legs.set(id, i % stops.length);
  }

  let route: THREE.Group | null = null;
  const advance = (id: string, leader: boolean): void => {
    const leg = (legs.get(id)! + 1) % stops.length;
    legs.set(id, leg);
    const stop = stops[leg]!;
    crowd.requestMoveTarget(climbers, id, stop.ref, stop.position);
    if (!leader) return;
    // The leader's whole route, found once with findPath and drawn as it climbs.
    const result = findPath(navMesh, climbers.agents[id]!.position, stop.position, [1, 0.6, 1], DEFAULT_QUERY_FILTER);
    stage.drop(route);
    route = stage.add(pathLine(result.path.map((p) => p.position), ORANGE, 0.06));
    const rise = stop.position[1] - climbers.agents[id]!.position[1];
    stage.say(`leader heading for ${stop.name}: ${result.path.length} corners, ${rise >= 0 ? 'up' : 'down'} ${Math.abs(rise).toFixed(1)} m`);
  };
  const leader = [...bodies.keys()][0]!;
  for (const id of bodies.keys()) advance(id, id === leader);

  stage.tick((dt) => {
    crowd.update(climbers, navMesh, dt);
    for (const [id, body] of bodies) {
      const agent = climbers.agents[id]!;
      body.position.set(...agent.position);
      face(body, agent.velocity);
      const failed = agent.targetState === crowd.AgentTargetState.FAILED;
      if (failed || crowd.isAgentAtTarget(climbers, id, 0.7)) advance(id, id === leader);
    }
  });
  return stage.dispose;
};

export default mount;
