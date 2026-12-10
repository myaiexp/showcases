// erodeAndMarkWalkableAreas, and one query filter per agent size
import { erodeAndMarkWalkableAreas, findPath, getNodeByRef, type QueryFilter, type Vec3 } from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, CYAN, PINK, pathLine } from '../../shared/draw.ts';
import { navOptions } from '../../shared/options.ts';
import { corridors } from '../../shared/levels-test.ts';
import { createStage } from '../../shared/stage.ts';
import { generateWithAreas } from './generate.ts';

// Area ids for spans too narrow for the medium and the large agent.
const NARROW_FOR_MEDIUM = 2;
const NARROW_FOR_LARGE = 3;

const AGENTS = [
  { name: 'small', radius: 0.15, color: LIME, excludes: [] as number[] },
  { name: 'medium', radius: 0.3, color: CYAN, excludes: [NARROW_FOR_MEDIUM] },
  { name: 'large', radius: 0.55, color: PINK, excludes: [NARROW_FOR_MEDIUM, NARROW_FOR_LARGE] },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 18.9, 14.2],
    spin: 0.04,
    hint: 'Click the far side of the wall: each agent size takes the narrowest doorway it fits through.',
  });
  const level = corridors();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // One navmesh for every size: erode by the smallest radius, mark what is too narrow for the others.
  const cellSize = 0.05;
  const options = navOptions({ cellSize, walkableRadiusWorld: AGENTS[0]!.radius, minRegionArea: 40, mergeRegionArea: 80 });
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeAndMarkWalkableAreas(
      options.walkableRadiusVoxels,
      [
        { areaId: NARROW_FOR_MEDIUM, walkableRadiusVoxels: Math.ceil(AGENTS[1]!.radius / cellSize) },
        { areaId: NARROW_FOR_LARGE, walkableRadiusVoxels: Math.ceil(AGENTS[2]!.radius / cellSize) },
      ],
      compactHeightfield,
    );
  });
  stage.show(createNavMeshHelper(navMesh));

  // A filter per size: it refuses the areas that agent is too wide for.
  const filters: QueryFilter[] = AGENTS.map((agent) => ({
    passFilter: (nodeRef, mesh) => !agent.excludes.includes(getNodeByRef(mesh, nodeRef).area),
    getCost: (pa, pb) => Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]),
  }));

  const start: Vec3 = [-6.4, 0, 4.5];
  stage.add(marker(0xffffff, 0.2, start));
  const endPin = stage.add(marker(0xffd23d, 0.22));
  let routes = stage.add(pathLine([]));
  const update = (end: Vec3): void => {
    endPin.position.set(...end);
    stage.drop(routes);
    routes = stage.add(pathLine([]));
    const lengths = AGENTS.map((agent, i) => {
      const result = findPath(navMesh, start, end, [0.5, 1, 0.5], filters[i]!);
      const points = result.success ? result.path.map((p) => p.position) : [];
      const line = pathLine(points, agent.color, 0.06, 0.12 + i * 0.07);
      routes.add(line);
      let length = 0;
      for (let k = 1; k < points.length; k++) length += Math.hypot(points[k]![0] - points[k - 1]![0], points[k]![2] - points[k - 1]![2]);
      return `${agent.name} ${length.toFixed(1)} m`;
    });
    stage.say(lengths.join(', '));
  };

  const ENDS: Vec3[] = [[-6.4, 0, -4.5], [0, 0, -4.5], [6, 0, -4.5], [-3, 0, -4.5]];
  update(ENDS[0]!);
  stage.pick(level.meshes, (p) => update(p));
  if (stage.preview) stage.every(2400, (i) => update(ENDS[i % ENDS.length]!));
  return stage.dispose;
};

export default mount;
