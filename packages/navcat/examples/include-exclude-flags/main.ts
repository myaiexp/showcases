// createDefaultQueryFilter includeFlags and excludeFlags on a river
import {
  createDefaultQueryFilter,
  erodeWalkableArea,
  findPath,
  FindNodePathResultFlags,
  getNodeByTileAndPoly,
  markBoxArea,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { yard } from '../../shared/g-levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';
import { generateWithAreas } from './generate.ts';

// Flag bits are ours to define. Ground polygons carry WALK, the river's carry SWIM.
const WALK = 0b01;
const SWIM = 0b10;
const RIVER = 2; // the area id painted on the river

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.4, 15.3],
    spin: 0.05,
    hint: 'The purple river is SWIM, the rest of the ground is WALK. Change the flags the filter includes and excludes.',
  });
  const level = yard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // A river across the whole yard, so crossing it means swimming.
  const options = navOptions();
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeWalkableArea(options.walkableRadiusVoxels, compactHeightfield);
    markBoxArea([-1.5, -1, -8, 1.5, 2, 8], RIVER, compactHeightfield);
  });
  // Give every polygon its flags: SWIM on the river, WALK elsewhere.
  for (const tile of Object.values(navMesh.tiles)) {
    tile.polys.forEach((poly, i) => {
      getNodeByTileAndPoly(navMesh, tile, i).flags = poly.area === RIVER ? SWIM : WALK;
    });
  }
  stage.show(createNavMeshHelper(navMesh));

  // The default filter passes a polygon when it has an included flag and no excluded one.
  const filter = createDefaultQueryFilter();
  const state = { walk: true, swim: true, noSwim: false };
  const start: Vec3 = [-8, 0, -4.5];
  const end: Vec3 = [8, 0, 4.5];
  stage.add(marker(LIME, 0.22, start));
  stage.add(marker(PINK, 0.22, end));
  let route = stage.add(pathLine([]));
  const update = (): void => {
    filter.includeFlags = (state.walk ? WALK : 0) | (state.swim ? SWIM : 0);
    filter.excludeFlags = state.noSwim ? SWIM : 0;
    const result = findPath(navMesh, start, end, [0.5, 1, 0.5], filter);
    stage.drop(route);
    const partial = (result.nodePathFlags & FindNodePathResultFlags.PARTIAL_PATH) !== 0;
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, partial ? 0x888888 : ORANGE, 0.09));
    stage.say(
      `includeFlags ${filter.includeFlags.toString(2).padStart(2, '0')}, excludeFlags ${filter.excludeFlags.toString(2).padStart(2, '0')}: ` +
        (partial ? 'no full route: it stops where the filter turns it away' : 'a full route'),
    );
  };

  update();
  const toggle = stage.toggle('includeFlags: WALK', { checked: true, onChange: (v) => ((state.walk = v), update()) });
  stage.toggle('includeFlags: SWIM', { checked: true, onChange: (v) => ((state.swim = v), update()) });
  stage.toggle('excludeFlags: SWIM', { checked: false, onChange: (v) => ((state.noSwim = v), update()) });
  // a card steps through four settings
  if (!toggle) {
    const SETTINGS = [[true, true, false], [true, true, true], [false, true, false], [true, false, false]] as const;
    stage.every(2000, (i) => {
      [state.walk, state.swim, state.noSwim] = SETTINGS[i % SETTINGS.length]!;
      update();
    });
  }
  return stage.dispose;
};

export default mount;
