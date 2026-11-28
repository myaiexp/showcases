// Paper Shaders example: Halftone CMYK: size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone CMYK: size',
  summary:
    'size is the size of one halftone cell for all four inks. Three boxes show 0.1, 0.3 and 0.7.',
  section: 'Image filters',
  tags: ['halftoneCmykFragmentShader', 'ShaderMount', 'setUniforms', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-cmyk.ts',
    'repo/packages/shaders-react/src/shaders/halftone-cmyk.tsx',
    'repo/docs/src/shader-defs/halftone-cmyk-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
