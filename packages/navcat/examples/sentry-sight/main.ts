// Sentries sweep fans of navmesh raycasts; walls cut their sight, and an intruder hides
import * as THREE from 'three';
import {
  createFindNearestPolyResult,
  DEFAULT_QUERY_FILTER,
  findNearestPoly,
  findRandomPoint,
  raycast,
  type Vec3,
} from 'navcat';
import { crowd, generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { agentBody, face, PINK } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const RAYS = 40;
const RANGE = 8;
const FOV = (80 * Math.PI) / 180;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 20, 14],
    spin: 0.03,
    hint: 'Each cone is 40 raycasts along the navmesh; a ray stops where it leaves walkable ground.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // Three sentries, each turning back and forth around its own heading.
  const nearest = createFindNearestPolyResult();
  const sentries = (
    [
      [-8.5, 8.5, -0.8],
      [8.5, 8.5, -2.4],
      [8.5, -8.5, 2.4],
    ] as const
  ).map(([x, z, heading], i) => {
    findNearestPoly(nearest, navMesh, [x, 0, z], [1, 1, 1], DEFAULT_QUERY_FILTER);
    const position: Vec3 = [...nearest.position];
    const body = stage.add(agentBody(0.35, 1.4, 0xf2efe8));
    body.position.set(...position);
    // the cone: a fan of triangles from the sentry to each ray's end, rewritten every frame
    const fan = new THREE.BufferGeometry();
    fan.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RAYS + 1) * 3), 3));
    fan.setIndex(Array.from({ length: RAYS - 1 }, (_, k) => [0, k + 1, k + 2]).flat());
    const material = new THREE.MeshBasicMaterial({
      color: 0x9be23c,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    stage.add(new THREE.Mesh(fan, material));
    return { ref: nearest.nodeRef, position, heading, phase: i * 2.1, body, fan, material };
  });

  // An intruder wandering the courtyard as a one-agent crowd.
  const rand = mulberry32(5);
  const people = crowd.create(0.4);
  const start = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
  const intruder = crowd.addAgent(people, navMesh, [...start.position], {
    radius: 0.3,
    height: 1.2,
    maxAcceleration: 8,
    maxSpeed: 2.2,
    collisionQueryRange: 2,
    separationWeight: 0,
    updateFlags: crowd.CrowdUpdateFlags.ANTICIPATE_TURNS | crowd.CrowdUpdateFlags.OPTIMIZE_VIS,
    queryFilter: DEFAULT_QUERY_FILTER,
  });
  const intruderBody = stage.add(agentBody(0.3, 1.2, PINK));
  const wander = (): void => {
    const goal = findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand);
    if (goal.success) crowd.requestMoveTarget(people, intruder, goal.nodeRef, goal.position);
  };
  wander();
  stage.pick(level.meshes, (p) => {
    findNearestPoly(nearest, navMesh, p, [1, 1, 1], DEFAULT_QUERY_FILTER);
    if (nearest.success) crowd.requestMoveTarget(people, intruder, nearest.nodeRef, nearest.position);
  });

  stage.tick((dt, t) => {
    crowd.update(people, navMesh, dt);
    const agent = people.agents[intruder]!;
    intruderBody.position.set(...agent.position);
    face(intruderBody, agent.velocity);
    const failed = agent.targetState === crowd.AgentTargetState.FAILED;
    if (failed || crowd.isAgentAtTarget(people, intruder, 0.6)) wander();

    let seen = 0;
    for (const s of sentries) {
      const facing = s.heading + Math.sin(t * 0.6 + s.phase) * 0.9;
      s.body.rotation.y = facing;
      const out = s.fan.attributes.position as THREE.BufferAttribute;
      out.setXYZ(0, s.position[0], s.position[1] + 0.08, s.position[2]);
      for (let k = 0; k < RAYS; k++) {
        const a = facing - FOV / 2 + (FOV * k) / (RAYS - 1);
        const end: Vec3 = [s.position[0] + Math.sin(a) * RANGE, s.position[1], s.position[2] + Math.cos(a) * RANGE];
        const hit = raycast(navMesh, s.ref, s.position, end, DEFAULT_QUERY_FILTER);
        const reach = Math.min(hit.t, 1); // t is Number.MAX_VALUE when nothing is hit
        const x = s.position[0] + (end[0] - s.position[0]) * reach;
        const z = s.position[2] + (end[2] - s.position[2]) * reach;
        out.setXYZ(k + 1, x, s.position[1] + 0.08, z);
      }
      out.needsUpdate = true;
      s.fan.computeBoundingSphere();

      // Spotted: inside the cone's angle and range, and a ray straight to the intruder is clear.
      const dx = agent.position[0] - s.position[0];
      const dz = agent.position[2] - s.position[2];
      const bearing = Math.atan2(dx, dz) - facing;
      const off = Math.atan2(Math.sin(bearing), Math.cos(bearing));
      const inCone = Math.abs(off) < FOV / 2 && Math.hypot(dx, dz) < RANGE;
      const spotted = inCone && raycast(navMesh, s.ref, s.position, agent.position, DEFAULT_QUERY_FILTER).t > 1;
      s.material.color.set(spotted ? 0xff3d3d : 0x9be23c);
      s.material.opacity = spotted ? 0.55 : 0.35;
      if (spotted) seen++;
    }
    stage.say(seen ? `spotted by ${seen} sentr${seen > 1 ? 'ies' : 'y'}` : 'the intruder is out of sight');
  });
  return stage.dispose;
};

export default mount;
