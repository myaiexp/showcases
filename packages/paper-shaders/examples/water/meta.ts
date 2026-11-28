// Paper Shaders example: Water
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water',
  summary:
    'Water ripples, caustics and highlights moving over an image. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['waterFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorHighlight', 'u_highlights', 'u_layering', 'u_edges', 'u_waves', 'u_caustic', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/water.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/docs/src/shader-defs/water-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
