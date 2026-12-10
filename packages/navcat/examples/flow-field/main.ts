// A flow field: Dijkstra from the goal, an arrow on every polygon
import * as THREE from 'three';
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { dot, marker, PINK, YELLOW } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { lineSet } from '../../shared/q-props.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { buildGraph, dijkstra } from './graph.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Click to move the goal. Every polygon points at the neighbour that is closer to it; the dots just follow the arrows.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  // The graph is navMesh.nodes (polygons) and navMesh.links (their neighbours): see graph.ts.
  const graph = buildGraph(navMesh);
  const goalPin = stage.add(marker(PINK));
  let arrows = stage.add(lineSet([]));
  let parent: number[] = [];
  const nearest = createFindNearestPolyResult();
  const rand = mulberry32(23);

  const flowers = Array.from({ length: stage.preview ? 24 : 48 }, () => ({ at: 0, mesh: stage.add(dot([0, 0, 0], YELLOW, 0.13)), pos: new THREE.Vector3() }));
  const respawn = (f: (typeof flowers)[number]): void => {
    f.at = Math.floor(rand() * graph.refs.length);
    f.pos.set(...graph.centre[f.at]!);
  };
  flowers.forEach(respawn);

  const setGoal = (point: Vec3): void => {
    findNearestPoly(nearest, navMesh, point, [1, 2, 1], DEFAULT_QUERY_FILTER);
    const goal = graph.index.get(nearest.nodeRef);
    if (!nearest.success || goal === undefined) return;
    goalPin.position.set(...nearest.position);
    parent = dijkstra(graph, goal).parent; // one Dijkstra from the goal gives every polygon its next step
    const pts: Vec3[] = [];
    parent.forEach((p, i) => {
      if (p < 0) return;
      const a = graph.centre[i]!;
      const b = graph.centre[p]!;
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dz) || 1;
      const ux = (dx / len) * Math.min(0.9, len);
      const uz = (dz / len) * Math.min(0.9, len);
      const tip: Vec3 = [a[0] + ux, a[1], a[2] + uz];
      pts.push(a, tip, tip, [tip[0] - ux * 0.35 - uz * 0.25, a[1], tip[2] - uz * 0.35 + ux * 0.25], tip, [tip[0] - ux * 0.35 + uz * 0.25, a[1], tip[2] - uz * 0.35 - ux * 0.25]);
    });
    stage.drop(arrows);
    arrows = stage.add(lineSet(pts, 0x2bd9ff, 0.2));
    flowers.forEach(respawn);
    stage.say(`one Dijkstra over ${graph.refs.length} polygons`);
  };
  setGoal([8, 0, -8]);
  if (stage.preview) stage.every(5000, () => setGoal(findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position));
  else stage.pick(level.meshes, setGoal);

  const target = new THREE.Vector3();
  stage.tick((dt) => {
    for (const f of flowers) {
      const next = parent[f.at] ?? -1;
      if (next < 0) {
        respawn(f);
      } else {
        target.set(...graph.centre[next]!);
        const d = f.pos.distanceTo(target);
        if (d < 0.2) f.at = next;
        else f.pos.addScaledVector(target.sub(f.pos), Math.min(1, (3 * dt) / d));
      }
      f.mesh.position.set(f.pos.x, f.pos.y + 0.3, f.pos.z);
    }
  });
  return stage.dispose;
};

export default mount;
