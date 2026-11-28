// Paper Shaders example: Spiral: noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral: noise',
  summary:
    'u_noise warps the whole canvas with noise at the frequency u_noiseFrequency (both must be above 0). Sweeping the strength turns the clean spiral into smoke rings.',
  section: 'Patterns',
  tags: ['spiralFragmentShader', 'ShaderMount', 'setUniforms', 'u_noise', 'u_noiseFrequency'],
  docs: [
    'repo/packages/shaders/src/shaders/spiral.ts',
    'repo/packages/shaders-react/src/shaders/spiral.tsx',
    'repo/docs/src/shader-defs/spiral-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
