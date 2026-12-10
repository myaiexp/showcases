// Straight path versus findSmoothPath, with sliders for its options
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, findSmoothPath, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Click to place the start, then the end. Orange: findPath. Cyan: findSmoothPath.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-10, 0, 3];
  let end: Vec3 = [10, 0, -3];
  let drawn = stage.add(pathLine([]));
  const options = { stepSize: 0.5, slop: 0.01, maxPoints: 256 };

  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const update = (): void => {
    const straight = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    // findSmoothPath walks the node path in steps of stepSize with moveAlongSurface, steering
    // at the next straight-path corner and accepting a corner within `slop`.
    const smooth = findSmoothPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER, options);
    stage.drop(drawn);
    drawn = stage.add(pathLine(straight.path.map((p) => p.position), ORANGE, 0.06, 0.12));
    drawn.add(pathLine(smooth.path.map((p) => p.position), CYAN, 0.045, 0.28));
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(`straight: ${straight.path.length} corners   |   smooth: ${smooth.path.length} points (maxPoints ${options.maxPoints})`);
  };
  update();

  const rand = mulberry32(8);
  const randomPoint = (): Vec3 => findRandomPoint(navMesh, DEFAULT_QUERY_FILTER, rand).position.slice() as Vec3;
  const shuffle = (): void => {
    start = randomPoint();
    end = randomPoint();
    update();
  };
  if (stage.preview) {
    shuffle();
    stage.every(2400, shuffle);
  } else {
    let next: 'start' | 'end' = 'start';
    stage.pick(level.meshes, (p) => {
      if (next === 'start') start = p;
      else end = p;
      next = next === 'start' ? 'end' : 'start';
      update();
    });
    stage.slider('stepSize', { min: 0.1, max: 3, step: 0.1, value: options.stepSize, onInput: (v) => ((options.stepSize = v), update()) });
    stage.slider('slop', { min: 0.01, max: 1, step: 0.01, value: options.slop, onInput: (v) => ((options.slop = v), update()) });
    stage.slider('maxPoints', { min: 2, max: 100, step: 1, value: options.maxPoints, onInput: (v) => ((options.maxPoints = v), update()) });
    stage.button('Random pair', shuffle);
  }
  return stage.dispose;
};

export default mount;
