// One Dijkstra from a source gives paths to several targets
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, findRandomPoint, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, PALETTE, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';
import { buildGraph, dijkstra } from './graph.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 25, 18],
    hint: 'Click to move the source. The five coloured targets stay put; all five paths come from one search.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const graph = buildGraph(navMesh);
  const rand = mulberry32(61);
  const nearest = createFindNearestPolyResult();
  const targets: number[] = [];
  for (let i = 0; i < 5; i++) {
    findNearestPoly(nearest, navMesh, findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position, [1, 2, 1], DEFAULT_QUERY_FILTER);
    const t = graph.index.get(nearest.nodeRef);
    if (t !== undefined) targets.push(t);
    stage.add(marker(PALETTE[i]!, 0.2, graph.centre[t ?? 0]!));
  }
  const pin = stage.add(marker(LIME, 0.25));
  let drawn = stage.add(pathLine([]));

  const setSource = (point: Vec3): void => {
    findNearestPoly(nearest, navMesh, point, [1, 2, 1], DEFAULT_QUERY_FILTER);
    const source = graph.index.get(nearest.nodeRef);
    if (!nearest.success || source === undefined) return;
    pin.position.set(...nearest.position);
    const { parent, dist } = dijkstra(graph, source); // one search for every target
    stage.drop(drawn);
    drawn = stage.add(pathLine([]));
    targets.forEach((t, i) => {
      if (!Number.isFinite(dist[t]!)) return; // not connected to the source
      const route: Vec3[] = [];
      for (let v = t; v >= 0; v = parent[v]!) route.push(graph.centre[v]!);
      route.reverse();
      drawn.add(pathLine([nearest.position, ...route], PALETTE[i]!, 0.05, 0.15 + i * 0.04));
    });
    stage.say(`distances: ${targets.map((t) => (Number.isFinite(dist[t]!) ? dist[t]!.toFixed(1) : 'cut off')).join(', ')}`);
  };
  setSource([-8, 0, 8]);
  if (stage.preview) stage.every(3000, () => setSource(findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position));
  else stage.pick(level.meshes, setSource);
  return stage.dispose;
};

export default mount;
