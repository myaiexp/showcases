// CrowdUpdateFlags: one squad avoids and separates, one does not
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, CYAN, face, ORANGE } from '../../shared/draw.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const F = crowd.CrowdUpdateFlags;
const SETS = [
  { label: 'none', flags: 0 },
  { label: 'SEPARATION', flags: F.SEPARATION },
  { label: 'OBSTACLE_AVOIDANCE', flags: F.OBSTACLE_AVOIDANCE },
  { label: 'OBSTACLE_AVOIDANCE | SEPARATION', flags: F.OBSTACLE_AVOIDANCE | F.SEPARATION },
];

type Walker = { id: string; body: ReturnType<typeof agentBody>; orange: boolean; ends: [Vec3, Vec3]; at: 0 | 1 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 26, 15],
    hint: 'Cyan agents always use no flags. Choose the update flags of the orange squad.',
  });
  const level = makeLevel([slab(24, 18)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const squads = crowd.create(0.4);
  const walkers: Walker[] = [];
  const nearest = createFindNearestPolyResult();
  const go = (w: Walker): void => {
    findNearestPoly(nearest, navMesh, w.ends[w.at], [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(squads, w.id, nearest.nodeRef, nearest.position);
  };
  for (let i = 0; i < 8; i++) {
    for (const orange of [false, true]) {
      // cyan walk west to east, orange east to west, on interleaved lanes so the flows collide
      const z = -7 + i * 2 + (orange ? 1 : 0);
      const ends: [Vec3, Vec3] = orange ? [[10, 0, z], [-10, 0, z]] : [[-10, 0, z], [10, 0, z]];
      const id = crowd.addAgent(squads, navMesh, [...ends[0]], {
        radius: 0.35,
        height: 1.3,
        maxAcceleration: 9,
        maxSpeed: 2.4,
        collisionQueryRange: 2.5,
        separationWeight: 2,
        updateFlags: orange ? SETS[3]!.flags : 0,
        queryFilter: DEFAULT_QUERY_FILTER,
      });
      const w: Walker = { id, body: stage.add(agentBody(0.35, 1.3, orange ? ORANGE : CYAN)), orange, ends, at: 1 };
      walkers.push(w);
      go(w);
    }
  }

  // The flags are a plain field on each agent, so changing them takes effect on the next update.
  const setFlags = (flags: number, label: string): void => {
    for (const w of walkers) if (w.orange) squads.agents[w.id]!.updateFlags = flags;
    stage.say(`orange squad: ${label}`);
  };
  setFlags(SETS[3]!.flags, SETS[3]!.label);
  if (stage.preview) {
    let i = 3;
    stage.every(5000, () => {
      i = (i + 3) % SETS.length;
      setFlags(SETS[i]!.flags, SETS[i]!.label);
    });
  } else {
    stage.select('orange flags', {
      options: SETS.map((s) => ({ value: s.flags, label: s.label })),
      value: SETS[3]!.flags,
      onChange: (flags) => setFlags(flags, SETS.find((s) => s.flags === flags)!.label),
    });
  }

  stage.tick((dt) => {
    crowd.update(squads, navMesh, dt);
    for (const w of walkers) {
      const agent = squads.agents[w.id]!;
      w.body.position.set(...agent.position);
      face(w.body, agent.velocity);
      if (crowd.isAgentAtTarget(squads, w.id, 0.8)) {
        w.at = w.at === 0 ? 1 : 0;
        go(w);
      }
    }
  });
  return stage.dispose;
};

export default mount;
