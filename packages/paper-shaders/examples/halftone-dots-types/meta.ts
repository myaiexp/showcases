// Paper Shaders example: Halftone Dots: types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone Dots: types',
  summary:
    'type changes how the dots meet: classic round dots, gooey ones that merge, holes, or soft edges (HalftoneDotsTypes). Three boxes show classic, gooey and soft.',
  section: 'Image filters',
  tags: ['halftoneDotsFragmentShader', 'ShaderMount', 'setUniforms', 'u_type'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-dots.ts',
    'repo/packages/shaders-react/src/shaders/halftone-dots.tsx',
    'repo/docs/src/shader-defs/halftone-dots-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
