// medianFilterWalkableArea removes single-span noise from the painted areas
import {
  type Box3,
  buildCompactHeightfield,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
  markBoxArea,
  markWalkableTriangles,
  medianFilterWalkableArea,
  rasterizeTriangles,
} from 'navcat';
import { createCompactHeightfieldSolidHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { mulberry32 } from '../../shared/random.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 17.7, 11.8], spin: 0.06 });
  const level = makeLevel([slab(16, 12)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  const cellSize = 0.2;
  const cellHeight = 0.2;
  const buildContext = BuildContext.create();
  const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
  markWalkableTriangles(positions, indices, triAreaIds, 45);
  const bounds: Box3 = [0, 0, 0, 0, 0, 0];
  calculateMeshBounds(bounds, positions, indices);
  const [width, height] = calculateGridSize([0, 0], bounds, cellSize);
  const heightfield = createHeightfield(width, height, bounds, cellSize, cellHeight);
  rasterizeTriangles(buildContext, heightfield, positions, indices, triAreaIds, 3);

  const MUD = 2;
  let shown: DebugObject | null = null;
  const build = (filter: boolean): void => {
    const compactHeightfield = buildCompactHeightfield(buildContext, 10, 3, heightfield);

    // A solid patch of area 2, and a sprinkle of single-cell specks of it, the same every time.
    markBoxArea([-6, -1, -3, -1, 2, 3], MUD, compactHeightfield);
    const rand = mulberry32(4);
    for (let i = 0; i < 90; i++) {
      const x = -7.6 + rand() * 15.2;
      const z = -5.6 + rand() * 11.2;
      markBoxArea([x, -1, z, x + 0.1, 2, z + 0.1], MUD, compactHeightfield);
    }
    const before = compactHeightfield.areas.filter((a) => a === MUD).length;

    if (filter) medianFilterWalkableArea(compactHeightfield);

    stage.drop(shown);
    shown = stage.show(createCompactHeightfieldSolidHelper(compactHeightfield));
    const after = compactHeightfield.areas.filter((a) => a === MUD).length;
    stage.say(filter ? `after the median filter: ${after} spans of area 2 (${before} before)` : `${before} spans of area 2, speckled`);
  };

  build(false);
  const toggle = stage.toggle('medianFilterWalkableArea', { checked: false, onChange: build });
  if (!toggle) stage.every(2000, (i) => build(i % 2 === 1));
  return stage.dispose;
};

export default mount;
