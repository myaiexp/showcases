// ANY_QUERY_FILTER against a filter that excludes the lava flag
import {
  ANY_QUERY_FILTER,
  createDefaultQueryFilter,
  erodeWalkableArea,
  findPath,
  getNodeByTileAndPoly,
  markCylinderArea,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine, YELLOW } from '../../shared/draw.ts';
import { yard } from '../../shared/g-levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';
import { generateWithAreas } from './generate.ts';

const SAFE = 1; // flag bits: every polygon is SAFE except the lava's
const LAVA = 2;
const LAVA_AREA = 2;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.4, 15.3],
    spin: 0.05,
    hint: 'Click twice to place start and end. Yellow: ANY_QUERY_FILTER. Orange: a filter that excludes the LAVA flag.',
  });
  const level = yard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  const options = navOptions();
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeWalkableArea(options.walkableRadiusVoxels, compactHeightfield);
    markCylinderArea([0, -1, 0], 3.6, 3, LAVA_AREA, compactHeightfield); // a lava lake in the middle
  });
  for (const tile of Object.values(navMesh.tiles)) {
    tile.polys.forEach((poly, i) => {
      getNodeByTileAndPoly(navMesh, tile, i).flags = poly.area === LAVA_AREA ? LAVA : SAFE;
    });
  }
  stage.show(createNavMeshHelper(navMesh));

  // ANY_QUERY_FILTER passes every polygon at plain distance cost. The other filter is a default
  // one (made with createDefaultQueryFilter, never the shared singleton) with LAVA excluded.
  const careful = createDefaultQueryFilter();
  careful.excludeFlags = LAVA;

  let start: Vec3 = [-9, 0, 0.5];
  let end: Vec3 = [9, 0, 0.5];
  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let routes = stage.add(pathLine([]));
  const update = (): void => {
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.drop(routes);
    routes = stage.add(pathLine([]));
    const measure = (filter: typeof careful | typeof ANY_QUERY_FILTER, color: number, lift: number): number => {
      const result = findPath(navMesh, start, end, [0.5, 1, 0.5], filter);
      const points = result.success ? result.path.map((p) => p.position) : [];
      routes.add(pathLine(points, color, 0.07, lift));
      let length = 0;
      for (let i = 1; i < points.length; i++) length += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![2] - points[i - 1]![2]);
      return length;
    };
    const any = measure(ANY_QUERY_FILTER, YELLOW, 0.2);
    const safe = measure(careful, ORANGE, 0.12);
    stage.say(`ANY_QUERY_FILTER ${any.toFixed(1)} m (through the lava), excluding LAVA ${safe.toFixed(1)} m`);
  };

  update();
  let next: 'start' | 'end' = 'start';
  stage.pick(level.meshes, (p) => {
    if (next === 'start') start = p;
    else end = p;
    next = next === 'start' ? 'end' : 'start';
    update();
  });
  const PAIRS: [Vec3, Vec3][] = [[[-9, 0, 0.5], [9, 0, 0.5]], [[-6, 0, -5], [6, 0, 5]], [[0, 0, -6], [0, 0, 6]], [[-8, 0, 5], [8, 0, -5]]];
  if (stage.preview) {
    stage.every(2200, (i) => {
      [start, end] = PAIRS[i % PAIRS.length]!;
      update();
    });
  }
  return stage.dispose;
};

export default mount;
