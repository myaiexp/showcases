// findSmoothPath following the hills of a terrain navmesh
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, findSmoothPath, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { terrain } from '../../shared/levels-extra.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 27, 25],
    target: [0, 1, 0],
    hint: 'Click to place the start, then the end. Orange: findPath. Cyan: findSmoothPath.',
  });
  const level = terrain();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh(
    { positions, indices },
    navOptions({ cellSize: 0.25, cellHeight: 0.2, walkableClimbWorld: 0.4, walkableHeightWorld: 1.6 }),
  );
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [0, 0, 0];
  let end: Vec3 = [0, 0, 0];
  let drawn = stage.add(pathLine([]));

  const halfExtents: Vec3 = [1, 2, 1];
  const update = (): void => {
    const straight = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    // Smooth points are placed with moveAlongSurface, so each one takes the detail-mesh height.
    const smooth = findSmoothPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER, {
      stepSize: 0.4,
      slop: 0.05,
      maxPoints: 400,
    });
    stage.drop(drawn);
    drawn = stage.add(pathLine(straight.path.map((p) => p.position), ORANGE, 0.05, 0.1));
    drawn.add(pathLine(smooth.path.map((p) => p.position), CYAN, 0.05, 0.22));
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(`straight: ${straight.path.length} corners   |   smooth: ${smooth.path.length} points over the hills`);
  };

  const rand = mulberry32(14);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  shuffle();
  if (stage.preview) {
    stage.every(2600, shuffle);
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
