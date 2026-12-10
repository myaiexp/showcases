// Click two spots and findPath draws the shortest route round the walls
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 26, 18],
    hint: 'Click the floor to place the start, click again for the end; drag to orbit.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-8, 0, 8];
  let end: Vec3 = [8, 0, -8];
  let route = stage.add(pathLine([]));

  // The query this example is about: findPath snaps both points onto the mesh, searches, and
  // string-pulls the node path into corner points.
  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const update = (): void => {
    const result = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    stage.drop(route);
    const points = result.success ? result.path.map((p) => p.position) : [];
    route = stage.add(pathLine(points, ORANGE, 0.09));
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(result.success ? `findPath: ${points.length} corner points` : 'findPath: no path (a point is off the mesh)');
  };
  update();

  // Cards cycle through random pairs, drawn with findRandomPoint from a seeded generator.
  const rand = mulberry32(21);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  if (stage.preview) {
    shuffle();
    stage.every(2200, shuffle);
  } else {
    let next: 'start' | 'end' = 'start';
    stage.pick(level.meshes, (p) => {
      if (next === 'start') start = p;
      else end = p;
      next = next === 'start' ? 'end' : 'start';
      update();
    });
    stage.button('Random pair', shuffle);
  }
  return stage.dispose;
};

export default mount;
