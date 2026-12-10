// Cheap versus thorough obstacle avoidance on one crossing
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, CYAN, face, ORANGE } from '../../shared/draw.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// Presets are copies: spread DEFAULT_OBSTACLE_AVOIDANCE_PARAMS, never write to it.
const D = crowd.DEFAULT_OBSTACLE_AVOIDANCE_PARAMS;
const PRESETS = {
  low: { ...D, adaptiveDivs: 3, adaptiveRings: 1, adaptiveDepth: 1 },
  high: { ...D, adaptiveDivs: 9, adaptiveRings: 3, adaptiveDepth: 5 },
};

type Walker = { id: string; body: ReturnType<typeof agentBody>; ends: [Vec3, Vec3]; at: 0 | 1; half: number };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 28, 16],
    hint: 'Left floor: cheap avoidance (cyan). Right floor: thorough avoidance (orange). Same agents, same crossing.',
  });
  const level = makeLevel([slab(14, 12, -8), slab(14, 12, 8)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const people = crowd.create(0.4);
  const walkers: Walker[] = [];
  const nearest = createFindNearestPolyResult();
  const go = (w: Walker): void => {
    findNearestPoly(nearest, navMesh, w.ends[w.at], [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, w.id, nearest.nodeRef, nearest.position);
  };
  for (const half of [0, 1]) {
    const cx = half === 0 ? -8 : 8;
    for (let i = 0; i < 12; i++) {
      const east = i % 2 === 0;
      const z = -4 + Math.floor(i / 2) * 1.6 + (east ? 0 : 0.7);
      const ends: [Vec3, Vec3] = east ? [[cx - 5.5, 0, z], [cx + 5.5, 0, z]] : [[cx + 5.5, 0, z], [cx - 5.5, 0, z]];
      const id = crowd.addAgent(people, navMesh, [...ends[0]], {
        radius: 0.35,
        height: 1.3,
        maxAcceleration: 9,
        maxSpeed: 2.2,
        collisionQueryRange: 2.5,
        separationWeight: 0,
        updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE,
        queryFilter: DEFAULT_QUERY_FILTER,
        obstacleAvoidance: half === 0 ? PRESETS.low : PRESETS.high,
      });
      const w: Walker = { id, body: stage.add(agentBody(0.35, 1.3, half === 0 ? CYAN : ORANGE)), ends, at: 1, half };
      walkers.push(w);
      go(w);
    }
  }

  // Count how often two agents of a half overlap, as a measure of how well they dodged.
  const bumps = [0, 0];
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
    for (let i = 0; i < walkers.length; i++) {
      for (let j = i + 1; j < walkers.length; j++) {
        if (walkers[i]!.half !== walkers[j]!.half) continue;
        const a = people.agents[walkers[i]!.id]!.position;
        const b = people.agents[walkers[j]!.id]!.position;
        if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.55) bumps[walkers[i]!.half]! += dt;
      }
    }
    stage.say(`overlap time: cheap ${bumps[0]!.toFixed(1)} s, thorough ${bumps[1]!.toFixed(1)} s`);
  });
  return stage.dispose;
};

export default mount;
