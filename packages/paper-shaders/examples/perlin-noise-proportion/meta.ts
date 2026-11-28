// Paper Shaders example: Perlin Noise: proportion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Perlin Noise: proportion',
  summary:
    'u_proportion is the blend point between colorBack and colorFront: sweeping it grows the foreground from specks into a flooded surface.',
  section: 'Noise',
  tags: ['perlinNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'u_proportion'],
  docs: [
    'repo/packages/shaders/src/shaders/perlin-noise.ts',
    'repo/packages/shaders-react/src/shaders/perlin-noise.tsx',
    'repo/docs/src/shader-defs/perlin-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
