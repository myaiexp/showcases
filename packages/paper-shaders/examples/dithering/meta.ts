// Paper Shaders example: Dithering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dithering',
  summary:
    'Animated two-colour dithering over seven pattern sources, with four dither types. The 6 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Patterns',
  tags: ['ditheringFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorFront', 'u_shape', 'u_type', 'u_pxSize', 'DitheringShapes', 'DitheringTypes'],
  docs: [
    'repo/packages/shaders/src/shaders/dithering.ts',
    'repo/packages/shaders-react/src/shaders/dithering.tsx',
    'repo/docs/src/shader-defs/dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
