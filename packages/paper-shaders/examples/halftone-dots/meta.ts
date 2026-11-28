// Paper Shaders example: Halftone Dots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone Dots',
  summary:
    'An image redrawn as a grid of dots sized by brightness. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['halftoneDotsFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorFront', 'u_originalColors', 'u_type', 'u_inverted', 'u_grid', 'u_size', 'u_radius'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-dots.ts',
    'repo/packages/shaders-react/src/shaders/halftone-dots.tsx',
    'repo/docs/src/shader-defs/halftone-dots-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
