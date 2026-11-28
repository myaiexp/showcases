// Paper Shaders example: Simplex Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplex Noise',
  summary:
    'Simplex noise banded through a palette of up to 10 colours. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Noise',
  tags: ['simplexNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorsCount', 'u_stepsPerColor', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/simplex-noise.ts',
    'repo/packages/shaders-react/src/shaders/simplex-noise.tsx',
    'repo/docs/src/shader-defs/simplex-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
