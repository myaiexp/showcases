// Paper Shaders example: Image Dithering: types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Dithering: types',
  summary:
    'type picks the dither pattern, mapped through DitheringTypes: random noise, or a 2x2, 4x4 or 8x8 ordered matrix. Three boxes show random, 2x2 and 8x8.',
  section: 'Image filters',
  tags: ['imageDitheringFragmentShader', 'ShaderMount', 'setUniforms', 'u_type'],
  docs: [
    'repo/packages/shaders/src/shaders/image-dithering.ts',
    'repo/packages/shaders-react/src/shaders/image-dithering.tsx',
    'repo/docs/src/shader-defs/image-dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
