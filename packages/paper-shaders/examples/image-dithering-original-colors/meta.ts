// Paper Shaders example: Image Dithering: original colors
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Dithering: original colors',
  summary:
    'originalColors dithers each colour channel of the picture instead of mapping to the three palette colours. Two boxes show it off and on; a card flips them on a timer.',
  section: 'Image filters',
  tags: ['imageDitheringFragmentShader', 'ShaderMount', 'setUniforms', 'u_originalColors'],
  docs: [
    'repo/packages/shaders/src/shaders/image-dithering.ts',
    'repo/packages/shaders-react/src/shaders/image-dithering.tsx',
    'repo/docs/src/shader-defs/image-dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
