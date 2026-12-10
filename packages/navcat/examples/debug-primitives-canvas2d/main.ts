// DebugPrimitive lists drawn on a 2D canvas by our own renderer
import {
  createCompactHeightfieldRegionsHelper,
  createHeightfieldHelper,
  createNavMeshHelper,
  createPolyMeshHelper,
  createSimplifiedContoursHelper,
  createTriangleAreaIdsHelper,
  type DebugPrimitive,
} from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper as createNavMeshObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';
import { drawPrimitives } from './render2d.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 30.7, 21.2],
    spin: 0.06,
    hint: 'Left: the navcat/three helper in WebGL. Right: the same navcat debug primitives on a 2D canvas, drawn by a 60-line renderer.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const { navMesh, intermediates } = generateSoloNavMesh({ positions, indices }, navOptions({ cellSize: 0.25 }));
  stage.show(createNavMeshObject(navMesh));

  // The core helpers return plain data: lists of triangles, lines, points and boxes.
  const SOURCES: [string, () => DebugPrimitive[]][] = [
    ['createNavMeshHelper', () => createNavMeshHelper(navMesh)],
    ['createTriangleAreaIdsHelper', () => createTriangleAreaIdsHelper(intermediates.input, intermediates.triAreaIds)],
    ['createHeightfieldHelper', () => createHeightfieldHelper(intermediates.heightfield)],
    ['createCompactHeightfieldRegionsHelper', () => createCompactHeightfieldRegionsHelper(intermediates.compactHeightfield)],
    ['createSimplifiedContoursHelper', () => createSimplifiedContoursHelper(intermediates.contourSet)],
    ['createPolyMeshHelper', () => createPolyMeshHelper(intermediates.polyMesh)],
  ];

  // An inset canvas over the scene, with the level's bounds fitted to it.
  const size = stage.preview ? 128 : 300;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.style.cssText = `position:absolute;right:8px;top:8px;width:${size}px;height:${size}px;border-radius:6px;background:#d9d2c3;
    border:1px solid #3a3f4a;pointer-events:none`;
  stage.canvas.parentElement!.append(canvas);
  const g = canvas.getContext('2d')!;
  const [x0, , z0, x1, , z1] = intermediates.heightfield.bounds;
  const scale = (size - 8) / Math.max(x1 - x0, z1 - z0);
  const project = (x: number, z: number): [number, number] => [4 + (x - x0) * scale, 4 + (z - z0) * scale];

  const draw = (index: number): void => {
    const [name, make] = SOURCES[index]!;
    const primitives = make();
    g.clearRect(0, 0, size, size);
    drawPrimitives(g, primitives, project, scale);
    const counts = primitives.map((p) => `${p.positions.length / 3} ${['triangle verts', 'line ends', 'points', 'boxes'][p.type]}`).join(', ');
    stage.say(`${name}: ${primitives.length} primitives (${counts})`);
  };

  draw(0);
  const picker = stage.select<number>('primitives', {
    options: SOURCES.map(([name], i) => ({ value: i, label: name })),
    value: 0,
    onChange: draw,
  });
  if (!picker) stage.every(1800, (i) => draw(i % SOURCES.length));
  return stage.dispose;
};

export default mount;
