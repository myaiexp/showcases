// Paper Shaders example: Image Dithering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image Dithering',
  summary:
    'An image reduced to a few colours with ordered or random dithering. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['imageDitheringFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorFront', 'u_colorHighlight', 'u_originalColors', 'u_inverted', 'u_type', 'u_size', 'u_colorSteps'],
  docs: [
    'repo/packages/shaders/src/shaders/image-dithering.ts',
    'repo/packages/shaders-react/src/shaders/image-dithering.tsx',
    'repo/docs/src/shader-defs/image-dithering-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
