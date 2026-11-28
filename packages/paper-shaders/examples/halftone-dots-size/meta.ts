// Paper Shaders example: Halftone Dots: size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone Dots: size',
  summary:
    'size is the size of one grid cell; smaller cells resolve more of the picture. Three boxes show 0.15, 0.4 and 0.8.',
  section: 'Image filters',
  tags: ['halftoneDotsFragmentShader', 'ShaderMount', 'setUniforms', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-dots.ts',
    'repo/packages/shaders-react/src/shaders/halftone-dots.tsx',
    'repo/docs/src/shader-defs/halftone-dots-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
