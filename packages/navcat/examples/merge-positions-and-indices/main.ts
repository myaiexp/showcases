// mergePositionsAndIndices welds the shared corners of meshes
import { generateSoloNavMesh, mergePositionsAndIndices } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import * as THREE from 'three';
import type { Mount } from '@/types.ts';
import { level as makeLevel, slab } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

const COLOURS = [0xd9d2c3, 0xc9b48f, 0xb3a993, 0xcdbfa4];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [0, 15.3, 11.8],
    spin: 0.08,
    hint: 'The slider sets how many floor pieces make a row: more pieces, more corners the merge welds together.',
  });

  let group: THREE.Group | null = null;
  let helper: DebugObject | null = null;
  const rebuild = (n: number): void => {
    stage.drop(group);
    stage.drop(helper);
    // n x n floor pieces, 3 m square, edge to edge: neighbours share their corner vertices
    const pieces: THREE.Mesh[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const piece = slab(3, 3, (i - (n - 1) / 2) * 3, 0, (j - (n - 1) / 2) * 3, COLOURS[(i + j) % COLOURS.length]);
        pieces.push(piece);
      }
    }
    group = stage.add(makeLevel(pieces).group);

    // Each mesh comes out as its own positions and indices ...
    const separate = pieces.map((piece) => {
      const [positions, indices] = getPositionsAndIndices([piece]);
      return { positions, indices };
    });
    // ... and merging welds vertices at identical positions into one shared vertex list.
    const [positions, indices] = mergePositionsAndIndices(separate);

    const { navMesh } = generateSoloNavMesh({ positions, indices }, navOptions());
    helper = stage.show(createNavMeshHelper(navMesh));
    const before = separate.reduce((sum, m) => sum + m.positions.length / 3, 0);
    stage.say(`${pieces.length} meshes: ${before} vertices apart, ${positions.length / 3} merged; ${indices.length / 3} triangles`);
  };

  const COUNTS = [1, 2, 3, 4];
  rebuild(COUNTS[2]!);
  const slider = stage.slider('floor pieces per row', { min: 1, max: 5, step: 1, value: 3, onInput: rebuild });
  if (!slider) stage.every(1800, (i) => rebuild(COUNTS[i % COUNTS.length]!));
  return stage.dispose;
};

export default mount;
