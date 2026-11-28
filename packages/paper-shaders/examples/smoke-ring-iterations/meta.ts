// Paper Shaders example: Smoke Ring: noise iterations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smoke Ring: noise iterations',
  summary:
    'noiseIterations is the number of noise layers shaping the ring: one gives a smooth halo, eight a ragged, detailed smoke. Three boxes show 1, 4 and 8.',
  section: 'Shapes & light',
  tags: ['smokeRingFragmentShader', 'ShaderMount', 'setUniforms', 'u_noiseIterations'],
  docs: [
    'repo/packages/shaders/src/shaders/smoke-ring.ts',
    'repo/packages/shaders-react/src/shaders/smoke-ring.tsx',
    'repo/docs/src/shader-defs/smoke-ring-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
