// rasterizeBox, Sphere, Capsule, Cylinder and Convex into a heightfield
import {
  type Box3,
  BuildContext,
  calculateGridSize,
  calculateMeshBounds,
  createHeightfield,
  markWalkableTriangles,
  rasterizeBox,
  rasterizeCapsule,
  rasterizeConvex,
  rasterizeCylinder,
  rasterizeSphere,
  rasterizeTriangles,
  type Vec3,
} from 'navcat';
import { createHeightfieldHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { countSpans } from '../../shared/g-props.ts';
import { block, level as makeLevel, slab } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

type Shape = 'box' | 'sphere' | 'capsule' | 'cylinder' | 'convex';
const SHAPES: Shape[] = ['box', 'sphere', 'capsule', 'cylinder', 'convex'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 14.2, 13], spin: 0.12 });
  // A floor, and a thin tall post that gives the heightfield some headroom above it.
  const level = makeLevel([slab(14, 14), block(0.3, 3, 0.3, 6.8, 0, 6.8)]);
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  const cellSize = 0.2;
  const cellHeight = 0.1;
  const OBSTACLE = 0; // area 0: not walkable, drawn red

  let shown: DebugObject | null = null;
  const build = (shape: Shape, size: number): void => {
    const buildContext = BuildContext.create();
    const triAreaIds = new Uint8Array(indices.length / 3).fill(0);
    markWalkableTriangles(positions, indices, triAreaIds, 45);
    const bounds: Box3 = [0, 0, 0, 0, 0, 0];
    calculateMeshBounds(bounds, positions, indices);
    const [width, height] = calculateGridSize([0, 0], bounds, cellSize);
    const heightfield = createHeightfield(width, height, bounds, cellSize, cellHeight);
    rasterizeTriangles(buildContext, heightfield, positions, indices, triAreaIds, 1);
    const before = countSpans(heightfield);

    // Solid volumes go in the same way: a shape, an area id, a span merge threshold, the context.
    const r = size;
    if (shape === 'box') {
      const halfEdges: Vec3[] = [[r * 1.5, 0, 0], [0, r * 0.8, 0], [0, 0, r]];
      rasterizeBox(heightfield, [0, r * 0.8, 0], halfEdges, OBSTACLE, 1, buildContext);
    } else if (shape === 'sphere') {
      rasterizeSphere(heightfield, [0, r, 0], r, OBSTACLE, 1, buildContext);
    } else if (shape === 'capsule') {
      rasterizeCapsule(heightfield, [-r * 1.4, r * 0.6, 0], [r * 1.4, r * 0.6, 0], r * 0.6, OBSTACLE, 1, buildContext);
    } else if (shape === 'cylinder') {
      rasterizeCylinder(heightfield, [0, 0.1, 0], [0, r * 1.5, 0], r, OBSTACLE, 1, buildContext);
    } else {
      // a pentagonal prism: five corners at the bottom (0-4), five at the top (5-9), faces wound outward
      const vertices: number[] = [];
      for (const y of [0.05, r * 1.4]) {
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          vertices.push(Math.cos(a) * r * 1.3, y, -Math.sin(a) * r * 1.3);
        }
      }
      const triangles: number[] = [0, 1, 2, 0, 2, 3, 0, 3, 4, 5, 7, 6, 5, 8, 7, 5, 9, 8];
      for (let i = 0; i < 5; i++) {
        const j = (i + 1) % 5;
        triangles.push(i, j, 5 + j, i, 5 + j, 5 + i);
      }
      rasterizeConvex(heightfield, vertices, triangles, OBSTACLE, 1, buildContext);
    }

    stage.drop(shown);
    shown = stage.show(createHeightfieldHelper(heightfield));
    stage.say(`rasterize${shape[0]!.toUpperCase()}${shape.slice(1)}: ${before} spans became ${countSpans(heightfield)}`);
  };

  let shape: Shape = 'box';
  let size = 1.2;
  build(shape, size);
  const picker = stage.select<Shape>('volume', {
    options: SHAPES.map((value) => ({ value, label: `rasterize${value[0]!.toUpperCase()}${value.slice(1)}` })),
    value: shape,
    onChange: (v) => build((shape = v), size),
  });
  stage.slider('size', { min: 0.5, max: 2.5, step: 0.1, value: size, onInput: (v) => build(shape, (size = v)) });
  if (!picker) stage.every(1800, (i) => build(SHAPES[i % SHAPES.length]!, size));
  return stage.dispose;
};

export default mount;
