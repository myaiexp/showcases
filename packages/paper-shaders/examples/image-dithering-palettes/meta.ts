// Paper Shaders example: Image Dithering: palettes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Dithering: palettes',
  summary:
    'colorSteps is how many levels each pixel is quantised to before dithering, between colorBack, colorFront and colorHighlight. Three boxes show 1, 2 and 7.',
  section: 'Image filters',
  tags: ['imageDitheringFragmentShader', 'ShaderMount', 'setUniforms', 'u_colorSteps'],
  docs: [
    'repo/packages/shaders/src/shaders/image-dithering.ts',
    'repo/packages/shaders-react/src/shaders/image-dithering.tsx',
    'repo/docs/src/shader-defs/image-dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
