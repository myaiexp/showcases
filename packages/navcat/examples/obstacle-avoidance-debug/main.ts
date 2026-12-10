// debugObstacleAvoidance: the velocities one agent sampled, coloured by penalty
import * as THREE from 'three';
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, CYAN, face, YELLOW } from '../../shared/draw.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { arrow, heat } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 26, 14],
    hint: 'The yellow agent records every velocity it tries: green dots cost little, red dots collide soon. The arrow is the one it picked.',
  });
  const level = makeLevel([slab(26, 14)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const people = crowd.create(0.4);
  type Walker = { id: string; body: ReturnType<typeof agentBody>; ends: [Vec3, Vec3]; at: 0 | 1 };
  const walkers: Walker[] = [];
  const nearest = createFindNearestPolyResult();
  const go = (w: Walker): void => {
    findNearestPoly(nearest, navMesh, w.ends[w.at], [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, w.id, nearest.nodeRef, nearest.position);
  };
  for (let i = 0; i < 9; i++) {
    const subject = i === 0;
    const z = subject ? 0 : -3 + (i - 1) * 0.8;
    const ends: [Vec3, Vec3] = subject ? [[-11, 0, 0], [11, 0, 0]] : [[11, 0, z], [-11, 0, z]];
    const id = crowd.addAgent(people, navMesh, [...ends[0]], {
      radius: 0.35,
      height: 1.3,
      maxAcceleration: 9,
      maxSpeed: 2.2,
      collisionQueryRange: 3,
      separationWeight: 1,
      updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE,
      queryFilter: DEFAULT_QUERY_FILTER,
      debugObstacleAvoidance: subject, // keeps obstacleAvoidanceDebugData for this agent
    });
    const w: Walker = { id, body: stage.add(agentBody(0.35, 1.3, subject ? YELLOW : CYAN)), ends, at: 1 };
    walkers.push(w);
    go(w);
  }

  const MAX = 600;
  const samples = stage.add(
    new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial(), MAX),
  );
  samples.count = 0;
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  let pick = stage.add(arrow([0, 0, 0], [0, 0, 0]));
  const subject = people.agents[walkers[0]!.id]!;

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    for (const w of walkers) {
      const agent = people.agents[w.id]!;
      w.body.position.set(...agent.position);
      face(w.body, agent.velocity);
      if (crowd.isAgentAtTarget(people, w.id, 0.8)) {
        w.at = w.at === 0 ? 1 : 0;
        go(w);
      }
    }
    const data = subject.obstacleAvoidanceDebugData;
    if (!data) return;
    // each sample is a candidate velocity with its penalty; draw it at position + velocity
    const worst = Math.max(...data.samples.map((s) => s.pen), 1e-6);
    samples.count = Math.min(MAX, data.samples.length);
    for (let i = 0; i < samples.count; i++) {
      const s = data.samples[i]!;
      matrix.setPosition(subject.position[0] + s.vel[0], subject.position[1] + 0.3, subject.position[2] + s.vel[2]);
      samples.setMatrixAt(i, matrix);
      samples.setColorAt(i, color.setRGB(...heat(0.45 - (s.pen / worst) * 0.45)));
    }
    samples.instanceMatrix.needsUpdate = true;
    if (samples.instanceColor) samples.instanceColor.needsUpdate = true;
    stage.drop(pick);
    const p = subject.position;
    const v = subject.newVelocity;
    pick = stage.add(arrow([p[0], p[1] + 0.2, p[2]], [p[0] + v[0], p[1] + 0.2, p[2] + v[2]], 0xffffff, 0.04, 0.1));
    stage.say(`${data.samples.length} sampled velocities, worst penalty ${worst.toFixed(1)}`);
  });
  return stage.dispose;
};

export default mount;
