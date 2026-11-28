// Paper Shaders example: Dithering: pixel size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dithering: pixel size',
  summary:
    'u_pxSize is the pixel size of the dithering grid, from 1 to 20. Small grids look like a photograph, large ones like a retro console.',
  section: 'Patterns',
  tags: ['ditheringFragmentShader', 'ShaderMount', 'setUniforms', 'u_pxSize'],
  docs: [
    'repo/packages/shaders/src/shaders/dithering.ts',
    'repo/packages/shaders-react/src/shaders/dithering.tsx',
    'repo/docs/src/shader-defs/dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
