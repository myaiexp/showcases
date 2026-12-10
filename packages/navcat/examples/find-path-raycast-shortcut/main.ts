// Any-angle shortcuts: the same findPath with raycastDistance off and on
import { DEFAULT_QUERY_FILTER, findPath, findRandomPoint, type FindPathResult, type Vec3 } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { CYAN, LIME, marker, ORANGE, PINK, pathLine } from '../../shared/draw.ts';
import { plaza } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const length = (r: FindPathResult): number => {
  let sum = 0;
  for (let i = 1; i < r.path.length; i++) {
    const a = r.path[i - 1]!.position;
    const b = r.path[i]!.position;
    sum += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  return sum;
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 31, 21],
    hint: 'Click to place the start, then the end. Orange: raycastDistance off. Cyan: on.',
  });
  const level = plaza();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
  stage.show(createNavMeshHelper(navMesh));

  const startPin = stage.add(marker(LIME));
  const endPin = stage.add(marker(PINK));
  let start: Vec3 = [-10, 0, -9];
  let end: Vec3 = [10, 0, 9];
  let raycastDistance = 12;
  let drawn = stage.add(pathLine([]));

  // Two queries differing only in FindPathOptions.raycastDistance: with a distance, the search casts a
  // ray from each node's grandparent and takes the shortcut when nothing blocks it.
  const halfExtents: Vec3 = [0.5, 0.5, 0.5];
  const update = (): void => {
    const plain = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER);
    const shortcut = findPath(navMesh, start, end, halfExtents, DEFAULT_QUERY_FILTER, { raycastDistance });
    stage.drop(drawn);
    drawn = stage.add(pathLine(plain.path.map((p) => p.position), ORANGE, 0.08, 0.12));
    drawn.add(pathLine(shortcut.path.map((p) => p.position), CYAN, 0.05, 0.3));
    startPin.position.set(...start);
    endPin.position.set(...end);
    stage.say(
      `off: ${plain.path.length} points, length ${length(plain).toFixed(2)}   |   raycastDistance ${raycastDistance}: ${shortcut.path.length} points, length ${length(shortcut).toFixed(2)}`,
    );
  };
  update();

  const rand = mulberry32(5);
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
    stage.slider('raycastDistance', {
      min: 0,
      max: 30,
      step: 1,
      value: raycastDistance,
      onInput: (v) => {
        raycastDistance = v;
        update();
      },
    });
    stage.button('Random pair', shuffle);
  }
  return stage.dispose;
};

export default mount;
