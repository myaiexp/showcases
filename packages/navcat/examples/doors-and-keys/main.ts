// Door polygons whose flags switch between open and closed, so routes reroute
import {
  DEFAULT_QUERY_FILTER,
  erodeWalkableArea,
  findPath,
  FindNodePathResultFlags,
  getNodeByTileAndPoly,
  markBoxArea,
  type Vec3,
} from 'navcat';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { LOOP_DOORS, roomsLoop } from '../../shared/g-levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';
import { generateWithAreas } from './generate.ts';

const OPEN = 1; // a polygon's flags: the default query filter lets flag 1 through ...
const CLOSED = 0; // ... and turns flag 0 away
const FIRST_DOOR_AREA = 4; // each door is painted with its own area id, 4 to 8
const NAMES = ['A-corridor', 'B-corridor', 'C-corridor', 'A-B', 'B-C'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 22.4, 14.2],
    spin: 0.04,
    hint: 'Toggle doors, or click two spots in the rooms: closed doors are red bars, and routes go round them.',
  });
  const level = roomsLoop();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // Paint a patch of floor in every doorway; each door becomes its own run of polygons.
  const options = navOptions();
  const navMesh = generateWithAreas(positions, indices, options, (compactHeightfield) => {
    erodeWalkableArea(options.walkableRadiusVoxels, compactHeightfield);
    LOOP_DOORS.forEach((d, i) => {
      const [w, h] = d.along === 'x' ? [1, 0.7] : [0.7, 1];
      markBoxArea([d.x - w, -1, d.z - h, d.x + w, 2, d.z + h], FIRST_DOOR_AREA + i, compactHeightfield);
    });
  });
  stage.show(createNavMeshHelper(navMesh));

  // Opening or closing a door is writing the flags of its polygons.
  const open = LOOP_DOORS.map(() => true);
  const setDoor = (i: number, isOpen: boolean): void => {
    open[i] = isOpen;
    for (const tile of Object.values(navMesh.tiles)) {
      tile.polys.forEach((poly, p) => {
        if (poly.area === FIRST_DOOR_AREA + i) getNodeByTileAndPoly(navMesh, tile, p).flags = isOpen ? OPEN : CLOSED;
      });
    }
    bars[i]!.visible = !isOpen;
  };
  const bars = LOOP_DOORS.map((d) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(d.along === 'x' ? 1.8 : 0.3, 1.2, d.along === 'x' ? 0.3 : 1.8),
      new THREE.MeshBasicMaterial({ color: 0xff3d3d, transparent: true, opacity: 0.75 }),
    );
    bar.position.set(d.x, 0.6, d.z);
    bar.visible = false;
    return stage.add(bar);
  });

  let start: Vec3 = [-7.5, 0, -4];
  let end: Vec3 = [7.5, 0, -4];
  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let route = stage.add(pathLine([]));
  const update = (): void => {
    startPin.position.set(...start);
    endPin.position.set(...end);
    const result = findPath(navMesh, start, end, [0.6, 1, 0.6], DEFAULT_QUERY_FILTER);
    stage.drop(route);
    // a blocked goal still "succeeds" with the nearest reachable end: read the PARTIAL_PATH flag
    const partial = (result.nodePathFlags & FindNodePathResultFlags.PARTIAL_PATH) !== 0;
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, partial ? 0x888888 : ORANGE, 0.09));
    const closed = NAMES.filter((_, i) => !open[i]).join(', ') || 'none';
    stage.say(`closed: ${closed}. ${partial ? 'blocked: the route only gets as near as it can' : 'route found'}`);
  };

  update();
  const toggles = NAMES.map((name, i) => stage.toggle(`${name} open`, { checked: true, onChange: (v) => (setDoor(i, v), update()) }));
  let next: 'start' | 'end' = 'start';
  stage.pick(level.meshes, (p) => {
    if (next === 'start') start = p;
    else end = p;
    next = next === 'start' ? 'end' : 'start';
    update();
  });
  if (!toggles[0]) {
    // a card closes doors in turn: the inner ones first, then the corridor door of room A
    const STATES = [[], [3], [3, 4], [3, 4, 0], [0], []];
    stage.every(1800, (i) => {
      const closed = STATES[i % STATES.length]!;
      NAMES.forEach((_, d) => setDoor(d, !closed.includes(d)));
      update();
    });
  }
  return stage.dispose;
};

export default mount;
