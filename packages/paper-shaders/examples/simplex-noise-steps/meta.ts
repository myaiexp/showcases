// Paper Shaders example: Simplex Noise: steps per colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplex Noise: steps per colour',
  summary:
    'u_stepsPerColor inserts in-between colours: with 1 the noise steps straight from one palette colour to the next, with 10 it gets a ten-shade ramp in each gap.',
  section: 'Noise',
  tags: ['simplexNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'u_stepsPerColor'],
  docs: [
    'repo/packages/shaders/src/shaders/simplex-noise.ts',
    'repo/packages/shaders-react/src/shaders/simplex-noise.tsx',
    'repo/docs/src/shader-defs/simplex-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
