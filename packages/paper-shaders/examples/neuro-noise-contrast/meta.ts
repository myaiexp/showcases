// Paper Shaders example: Neuro Noise: contrast
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neuro Noise: contrast',
  summary:
    'u_contrast is the sharpness of the transition between colorMid and colorBack: soft haze at 0, hard-edged webs at 1.',
  section: 'Noise',
  tags: ['neuroNoiseFragmentShader', 'ShaderMount', 'u_contrast'],
  docs: [
    'repo/packages/shaders/src/shaders/neuro-noise.ts',
    'repo/packages/shaders-react/src/shaders/neuro-noise.tsx',
    'repo/docs/src/shader-defs/neuro-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
