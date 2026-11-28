// Paper Shaders example: Halftone Dots: grids
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone Dots: grids',
  summary:
    'grid lays the dots on a square or hexagonal lattice, mapped through HalftoneDotsGrids. Two boxes show both; a card swaps them on a timer.',
  section: 'Image filters',
  tags: ['halftoneDotsFragmentShader', 'ShaderMount', 'setUniforms', 'u_grid'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-dots.ts',
    'repo/packages/shaders-react/src/shaders/halftone-dots.tsx',
    'repo/docs/src/shader-defs/halftone-dots-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
