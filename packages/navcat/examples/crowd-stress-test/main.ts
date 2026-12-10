// A maze full of walkers: the crowd update cost as the agent count grows
import * as THREE from 'three';
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { PALETTE } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30, 17],
    hint: 'Pick a count: every agent plans its own route through the maze and avoids the others.',
  });
  const level = maze();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions({ walkableRadiusWorld: 0.3 }));
  stage.show(createNavMeshHelper(navMesh));

  const MAX = 400;
  const shape = new THREE.CapsuleGeometry(0.25, 0.6, 3, 8);
  shape.translate(0, 0.55, 0);
  const swarm = stage.add(new THREE.InstancedMesh(shape, new THREE.MeshStandardMaterial({ roughness: 0.5 }), MAX));
  const color = new THREE.Color();
  for (let i = 0; i < MAX; i++) swarm.setColorAt(i, color.set(PALETTE[i % PALETTE.length]!));

  const rand = mulberry32(77);
  const nearest = createFindNearestPolyResult();
  let people = crowd.create(0.35);
  let ids: string[] = [];
  const retarget = (id: string): void => {
    findNearestPoly(nearest, navMesh, findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position, [1, 2, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, id, nearest.nodeRef, nearest.position);
  };
  const populate = (count: number): void => {
    people = crowd.create(0.35);
    ids = [];
    for (let i = 0; i < count; i++) {
      const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
      const id = crowd.addAgent(people, navMesh, start, {
        radius: 0.25,
        height: 1.2,
        maxAcceleration: 8,
        maxSpeed: 1.6 + rand() * 1.2,
        collisionQueryRange: 1.8,
        separationWeight: 1,
        updateFlags: crowd.CrowdUpdateFlags.OBSTACLE_AVOIDANCE | crowd.CrowdUpdateFlags.SEPARATION | crowd.CrowdUpdateFlags.ANTICIPATE_TURNS,
        queryFilter: DEFAULT_QUERY_FILTER,
      });
      ids.push(id);
      retarget(id);
    }
    swarm.count = count;
  };
  populate(stage.preview ? 40 : 200);

  const matrix = new THREE.Matrix4();
  let cost = 0;
  stage.tick((dt) => {
    const t0 = performance.now();
    crowd.update(people, navMesh, dt);
    cost += (performance.now() - t0 - cost) * 0.1;
    ids.forEach((id, i) => {
      const agent = people.agents[id]!;
      matrix.setPosition(agent.position[0], agent.position[1], agent.position[2]);
      swarm.setMatrixAt(i, matrix);
      if (crowd.isAgentAtTarget(people, id, 0.8)) retarget(id);
    });
    swarm.instanceMatrix.needsUpdate = true;
    stage.say(`${ids.length} agents, crowd.update ${cost.toFixed(1)} ms per frame`);
  });
  if (!stage.preview) {
    stage.select('agents', {
      options: [50, 100, 200, 300, 400].map((n) => ({ value: n, label: String(n) })),
      value: 200,
      onChange: populate,
    });
  }
  return stage.dispose;
};

export default mount;
