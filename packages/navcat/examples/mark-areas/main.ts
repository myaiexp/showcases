// markBoxArea, markRotatedBoxArea, markConvexPolyArea, markCylinderArea
import {
  type Box3,
  buildCompactHeightfield,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
  erodeWalkableArea,
  markBoxArea,
  markConvexPolyArea,
  markCylinderArea,
  markRotatedBoxArea,
  markWalkableTriangles,
  rasterizeTriangles,
} from 'navcat';
import { createCompactHeightfieldSolidHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 20.1, 14.2], spin: 0.08 });
  const level = makeLevel([slab(18, 14)]);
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

  // The areas to paint: each id gets its own colour in the helper (1 is the plain walkable area).
  const BOX = 2;
  const ROTATED = 3;
  const CONVEX = 4;
  const CYLINDER = 5;
  const on = { box: true, rotated: true, convex: true, cylinder: true };
  let angle = 0.6;

  let shown: DebugObject | null = null;
  const build = (): void => {
    // Each pass starts from a fresh compact heightfield, then marks whichever shapes are on.
    const compactHeightfield = buildCompactHeightfield(buildContext, 10, 3, heightfield);
    erodeWalkableArea(1, compactHeightfield);
    if (on.box) markBoxArea([-7, -1, -5, -3, 2, -1], BOX, compactHeightfield);
    if (on.rotated) markRotatedBoxArea([3.5, 0, -3], [2.4, 1, 0.9], angle, ROTATED, compactHeightfield);
    if (on.convex) {
      const pentagon: number[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        pentagon.push(-4.5 + Math.cos(a) * 2.2, 0, 3.5 + Math.sin(a) * 2.2);
      }
      markConvexPolyArea(pentagon, -1, 2, CONVEX, compactHeightfield);
    }
    if (on.cylinder) markCylinderArea([4, -1, 3.5], 2.2, 3, CYLINDER, compactHeightfield);

    stage.drop(shown);
    shown = stage.show(createCompactHeightfieldSolidHelper(compactHeightfield));
    const counts = [BOX, ROTATED, CONVEX, CYLINDER].map((id) => compactHeightfield.areas.filter((a) => a === id).length);
    stage.say(`spans marked: box ${counts[0]}, rotated box ${counts[1]}, convex poly ${counts[2]}, cylinder ${counts[3]}`);
  };

  build();
  const toggles = [
    stage.toggle('markBoxArea', { checked: true, onChange: (v) => ((on.box = v), build()) }),
    stage.toggle('markRotatedBoxArea', { checked: true, onChange: (v) => ((on.rotated = v), build()) }),
    stage.toggle('markConvexPolyArea', { checked: true, onChange: (v) => ((on.convex = v), build()) }),
    stage.toggle('markCylinderArea', { checked: true, onChange: (v) => ((on.cylinder = v), build()) }),
  ];
  stage.slider('angle of the rotated box', {
    min: 0, max: 3.1, step: 0.1, value: angle, format: (v) => `${v.toFixed(1)} rad`,
    onInput: (v) => ((angle = v), build()),
  });
  if (!toggles[0]) {
    // on a card the shapes are painted one after another, the rotated box turning as it goes
    stage.every(1000, (i) => {
      const step = i % 6;
      on.box = step >= 1;
      on.rotated = step >= 2;
      on.convex = step >= 3;
      on.cylinder = step >= 4;
      angle = 0.6 + (i % 12) * 0.25;
      build();
    });
  }
  return stage.dispose;
};

export default mount;
