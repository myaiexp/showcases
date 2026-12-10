// separationWeight: how hard agents push apart while they crowd round one spot
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PALETTE } from '../../shared/draw.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 26, 14], hint: 'Agents gather in the middle, then spread back to the rim, again and again.' });
  const level = makeLevel([slab(22, 22)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.35 }));
  stage.show(createNavMeshHelper(navMesh));

  const people = crowd.create(0.4);
  const ids: string[] = [];
  const bodies: ReturnType<typeof agentBody>[] = [];
  const rim = (i: number, n: number): Vec3 => [Math.cos((i / n) * 6.283) * 8, 0, Math.sin((i / n) * 6.283) * 8];
  const N = 24;
  for (let i = 0; i < N; i++) {
    // SEPARATION alone, so separationWeight is the only thing keeping agents apart
    ids.push(
      crowd.addAgent(people, navMesh, rim(i, N), {
        radius: 0.35,
        height: 1.3,
        maxAcceleration: 8,
        maxSpeed: 2.5,
        collisionQueryRange: 3,
        separationWeight: 2,
        updateFlags: crowd.CrowdUpdateFlags.SEPARATION,
        queryFilter: DEFAULT_QUERY_FILTER,
      }),
    );
    bodies.push(stage.add(agentBody(0.35, 1.3, PALETTE[i % PALETTE.length]!)));
  }

  const nearest = createFindNearestPolyResult();
  let inward = true;
  const sendAll = (): void => {
    ids.forEach((id, i) => {
      findNearestPoly(nearest, navMesh, inward ? [0, 0, 0] : rim(i, N), [1, 2, 1], DEFAULT_QUERY_FILTER);
      if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
    });
    inward = !inward;
  };
  sendAll();
  stage.every(7000, sendAll);

  const setWeight = (w: number): void => {
    for (const id of ids) people.agents[id]!.separationWeight = w;
    stage.say(`separationWeight ${w.toFixed(1)}`);
  };
  setWeight(2);
  if (stage.preview) {
    const weights = [0.2, 1, 3, 6];
    let i = 0;
    stage.every(3500, () => setWeight(weights[++i % weights.length]!));
  } else {
    stage.slider('separationWeight', { min: 0, max: 8, step: 0.2, value: 2, onInput: setWeight });
  }

  stage.tick((dt) => {
    crowd.update(people, navMesh, dt);
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      bodies[i]!.position.set(...agent.position);
      face(bodies[i]!, agent.velocity);
    });
  });
  return stage.dispose;
};

export default mount;
