// Hikers in the hills: a crowd crosses rolling terrain, leaving trails round the steep ridges
import * as THREE from 'three';
import { DEFAULT_QUERY_FILTER, findRandomPoint } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { terrain } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const TRAIL = 90; // points kept per hiker

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [16, 17, 16], target: [0, 1.5, 0], spin: 0.05 });
  const hills = terrain(26, stage.preview ? 48 : 64, 5);
  stage.add(hills.group);
  const [positions, indices] = getPositionsAndIndices(hills.meshes);
  // Slopes past 35° stay clay: the ridges hikers must walk round.
  const { navMesh } = generateSoloNavMesh(
    { positions, indices },
    navOptions({ cellSize: 0.2, cellHeight: 0.1, walkableSlopeAngleDegrees: 35, walkableClimbWorld: 0.3 }),
  );
  stage.show(createNavMeshHelper(navMesh));

  const rand = mulberry32(13);
  const hikers = crowd.create(0.4);
  const party: { id: string; body: THREE.Object3D; trail: THREE.BufferAttribute; line: THREE.Line; n: number }[] = [];
  const count = stage.preview ? 8 : 14;
  for (let i = 0; i < count; i++) {
    const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    const id = crowd.addAgent(hikers, navMesh, [...start.position], {
      radius: 0.3,
      height: 1.1,
      maxAcceleration: 6,
      maxSpeed: 1.6 + rand() * 0.8,
      collisionQueryRange: 2,
      separationWeight: 1,
      updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OPTIMIZE_VIS | crowd.CrowdUpdateFlags.SEPARATION,
      queryFilter: DEFAULT_QUERY_FILTER,
    });
    const color = PALETTE[i % PALETTE.length]!;
    const trail = new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3);
    const geometry = new THREE.BufferGeometry().setAttribute('position', trail);
    geometry.setDrawRange(0, 0);
    const line = stage.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 })));
    party.push({ id, body: stage.add(agentBody(0.3, 1.1, color)), trail, line, n: 0 });
  }
  const wander = (id: string): void => {
    const goal = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    if (goal.success) crowd.requestMoveTarget(hikers, id, goal.nodeRef, goal.position);
  };
  for (const h of party) wander(h.id);

  // Every 0.2 s each hiker drops a trail point; the oldest falls off the end.
  stage.every(200, () => {
    for (const h of party) {
      const p = hikers.agents[h.id]!.position;
      const arr = h.trail.array as Float32Array;
      arr.copyWithin(3, 0, (TRAIL - 1) * 3);
      arr.set([p[0], p[1] + 0.08, p[2]], 0);
      h.n = Math.min(TRAIL, h.n + 1);
      h.line.geometry.setDrawRange(0, h.n);
      h.trail.needsUpdate = true;
      h.line.geometry.computeBoundingSphere();
    }
  });

  stage.tick((dt) => {
    crowd.update(hikers, navMesh, dt);
    for (const h of party) {
      const agent = hikers.agents[h.id]!;
      h.body.position.set(...agent.position);
      face(h.body, agent.velocity);
      const failed = agent.targetState === crowd.AgentTargetState.FAILED;
      if (failed || crowd.isAgentAtTarget(hikers, h.id, 0.8)) wander(h.id);
    }
  });
  stage.say(`${count} hikers on a navmesh that stops at 35° slopes; trails show the long way round`);
  return stage.dispose;
};

export default mount;
