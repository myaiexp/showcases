// Paper Shaders example: Halftone CMYK
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Halftone CMYK',
  summary:
    'An image redrawn as overlapping cyan, magenta, yellow and black halftone screens. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['halftoneCmykFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorC', 'u_colorM', 'u_colorY', 'u_colorK', 'u_size', 'u_gridNoise', 'u_type'],
  docs: [
    'repo/packages/shaders/src/shaders/halftone-cmyk.ts',
    'repo/packages/shaders-react/src/shaders/halftone-cmyk.tsx',
    'repo/docs/src/shader-defs/halftone-cmyk-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
