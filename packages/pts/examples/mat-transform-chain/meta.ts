// pts example: Matrix Transform Chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matrix Transform Chain',
  summary:
    'A small house is sent through one Mat built by chaining scale2D, shear2D, rotate2D and translate2D, applied to every point with Mat.transform2D. The matrix values are printed in the readout.',
  section: 'Mat & Vec',
  tags: ['Mat', 'Mat.scale2D', 'Mat.shear2D', 'Mat.rotate2D', 'Mat.translate2D', 'Mat.transform2D'],
  docs: ['repo/docs.md', 'repo/src/LinearAlgebra.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
