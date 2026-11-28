// Paper Shaders example: Neuro Noise: brightness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neuro Noise: brightness',
  summary:
    'u_brightness is the luminosity of the crossing points, where the colorFront highlights light up.',
  section: 'Noise',
  tags: ['neuroNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'u_brightness'],
  docs: [
    'repo/packages/shaders/src/shaders/neuro-noise.ts',
    'repo/packages/shaders-react/src/shaders/neuro-noise.tsx',
    'repo/docs/src/shader-defs/neuro-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
