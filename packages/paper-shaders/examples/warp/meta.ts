// Paper Shaders example: Warp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Warp',
  summary:
    'Colour fields warped by noise and swirls over checks, stripes or a split edge. The 6 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Patterns',
  tags: ['warpFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorsCount', 'u_proportion', 'u_softness', 'u_distortion', 'u_swirl', 'u_swirlIterations', 'u_shapeScale', 'u_shape', 'WarpPatterns'],
  docs: [
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
    'repo/docs/src/shader-defs/warp-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
