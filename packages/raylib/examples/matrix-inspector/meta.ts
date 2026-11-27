// raylib example: Matrix inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matrix inspector',
  summary: "A three-block letter F is moved by MatrixTranslate, MatrixRotate and MatrixScale multiplied in any of six orders, with the resulting 4x4 matrix printed live and its columns drawn as arrows. Sliders drive the parts; the order decides the shear.",
  section: 'raymath',
  tags: ['MatrixMultiply', 'MatrixTranslate', 'MatrixRotate', 'MatrixScale', 'MatrixDecompose', 'MatrixDeterminant', 'rlMultMatrixf'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
