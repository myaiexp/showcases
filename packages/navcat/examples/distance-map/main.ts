// A distance map: every polygon coloured by its graph distance from the probe
import { createFindNearestPolyResult, DEFAULT_QUERY_FILTER, findNearestPoly, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, createNavMeshPolyHelper, getPositionsAndIndices } from 'navcat/three';
import type { DebugObject } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { marker, PINK } from '../../shared/draw.ts';
import { maze } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { heat } from '../../shared/q-props.ts';
import { createStage } from '../../shared/stage.ts';
import { buildGraph, dijkstra } from './graph.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30, 17],
    hint: 'Click the maze to move the source. Blue is near, red is far, measured along the corridors, not as the crow flies.',
  });
  const level = maze();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const graph = buildGraph(navMesh);
  const pin = stage.add(marker(PINK));
  const nearest = createFindNearestPolyResult();
  let painted: DebugObject[] = [];

  const setSource = (point: Vec3): void => {
    findNearestPoly(nearest, navMesh, point, [1, 2, 1], DEFAULT_QUERY_FILTER);
    const source = graph.index.get(nearest.nodeRef);
    if (!nearest.success || source === undefined) return;
    pin.position.set(...nearest.position);
    const { dist } = dijkstra(graph, source);
    const far = Math.max(...dist.filter(Number.isFinite));
    for (const helper of painted) stage.drop(helper);
    // one polygon helper per node, each in its own colour
    painted = graph.refs.map((ref, i) =>
      stage.show(createNavMeshPolyHelper(navMesh, ref, heat(Number.isFinite(dist[i]!) ? (dist[i]! / far) * 0.85 : 1))),
    );
    stage.say(`farthest polygon: ${far.toFixed(1)} units away through ${graph.refs.length} polygons`);
  };
  setSource([-8.4, 0, -8.4]);
  if (stage.preview) {
    const spots: Vec3[] = [[-8.4, 0, -8.4], [8.4, 0, 8.4], [-8, 0, 7], [7, 0, -7]];
    let i = 0;
    stage.every(3200, () => setSource(spots[++i % spots.length]!));
  } else {
    stage.pick(level.meshes, setSource);
  }
  return stage.dispose;
};

export default mount;
