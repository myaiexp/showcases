// A QueryFilter whose getCost scales each area: mud is slow, the road is quick
import {
  erodeWalkableArea,
  findPath,
  getNodeByRef,
  markBoxArea,
  type QueryFilter,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { yard } from '../../shared/g-levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';
import { generateWithAreas } from './generate.ts';

const MUD = 2;
const ROAD = 3;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.4, 15.3],
    spin: 0.05,
    hint: 'Raise the mud cost: the route leaves the direct line through the purple mud for the yellow road.',
  });
  const level = yard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // A mud patch across the middle and a road along the front edge.
  const options = navOptions();
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeWalkableArea(options.walkableRadiusVoxels, compactHeightfield);
    markBoxArea([-3, -1, -3, 3, 2, 7], MUD, compactHeightfield);
    markBoxArea([-11, -1, -7, 11, 2, -5.5], ROAD, compactHeightfield);
  });
  stage.show(createNavMeshHelper(navMesh));

  // The filter: every polygon passes, but its cost is the distance times its area's multiplier.
  const multiplier: Record<number, number> = { 0: 1, [MUD]: 1, [ROAD]: 0.4 };
  const filter: QueryFilter = {
    passFilter: () => true,
    getCost: (pa, pb, mesh, _prev, cur) => {
      const distance = Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
      return distance * (multiplier[getNodeByRef(mesh, cur).area] ?? 1);
    },
  };

  const start: Vec3 = [-9, 0, 3];
  const end: Vec3 = [9, 0, 3];
  stage.add(marker(LIME, 0.22, start));
  stage.add(marker(PINK, 0.22, end));
  let route = stage.add(pathLine([]));
  const update = (mudCost: number): void => {
    multiplier[MUD] = mudCost;
    const result = findPath(navMesh, start, end, [0.5, 1, 0.5], filter);
    stage.drop(route);
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, ORANGE, 0.09));
    const viaRoad = points.some((p) => p[2] < -4.5);
    stage.say(`mud cost x${mudCost.toFixed(1)}, road x0.4: the route ${viaRoad ? 'takes the road' : 'goes through the mud'}`);
  };

  const COSTS = [1, 1.5, 2, 3, 5, 8];
  update(COSTS[0]!);
  const slider = stage.slider('mud cost multiplier', { min: 1, max: 8, step: 0.1, value: COSTS[0]!, onInput: update });
  if (!slider) stage.every(1800, (i) => update(COSTS[i % COSTS.length]!));
  return stage.dispose;
};

export default mount;
