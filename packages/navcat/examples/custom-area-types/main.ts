// Marked water areas and a query filter whose passFilter can exclude them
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

const WATER = 2; // area ids are ours to choose; 0 is the plain ground

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.4, 15.3],
    spin: 0.05,
    hint: 'Click twice to place start and end. Water is the purple river; the bridge in the middle is plain ground.',
  });
  const level = yard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // A river across the yard from front to back, with a bridge gap in the middle, painted as area 2.
  const options = navOptions();
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeWalkableArea(options.walkableRadiusVoxels, compactHeightfield);
    markBoxArea([-1.2, -1, -7, 1.2, 2, -1.8], WATER, compactHeightfield);
    markBoxArea([-1.2, -1, 1.8, 1.2, 2, 7], WATER, compactHeightfield);
  });
  stage.show(createNavMeshHelper(navMesh));

  // The filter: a polygon passes unless it is water and swimming is off.
  let waterPasses = false;
  const filter: QueryFilter = {
    passFilter: (nodeRef, mesh) => waterPasses || getNodeByRef(mesh, nodeRef).area !== WATER,
    getCost: (pa, pb) => Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]),
  };

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-8, 0, -4.5];
  let end: Vec3 = [8, 0, -4.5];
  let route = stage.add(pathLine([]));
  const update = (): void => {
    const result = findPath(navMesh, start, end, [0.5, 1, 0.5], filter);
    stage.drop(route);
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, ORANGE, 0.09));
    startPin.position.set(...start);
    endPin.position.set(...end);
    let length = 0;
    for (let i = 1; i < points.length; i++) length += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![2] - points[i - 1]![2]);
    stage.say(`${waterPasses ? 'water passes the filter' : 'water excluded by passFilter'}: route ${length.toFixed(1)} m`);
  };
  update();

  const toggle = stage.toggle('water passes the filter', { checked: false, onChange: (v) => ((waterPasses = v), update()) });
  let next: 'start' | 'end' = 'start';
  stage.pick(level.meshes, (p) => {
    if (next === 'start') start = p;
    else end = p;
    next = next === 'start' ? 'end' : 'start';
    update();
  });
  if (!toggle) stage.every(2200, (i) => ((waterPasses = i % 2 === 1), update()));
  return stage.dispose;
};

export default mount;
