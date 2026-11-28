// Paper Shaders example: Swirl
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swirl',
  summary:
    'Bands of colour twisting into spirals, arcs and circular ripples. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Patterns',
  tags: ['swirlFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colors', 'u_colorsCount', 'u_bandCount', 'u_twist', 'u_center', 'u_proportion', 'u_softness', 'u_noiseFrequency', 'u_noise'],
  docs: [
    'repo/packages/shaders/src/shaders/swirl.ts',
    'repo/packages/shaders-react/src/shaders/swirl.tsx',
    'repo/docs/src/shader-defs/swirl-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
