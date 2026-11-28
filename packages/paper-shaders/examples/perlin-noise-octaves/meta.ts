// Paper Shaders example: Perlin Noise: octaves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Perlin Noise: octaves',
  summary:
    'u_octaveCount layers noise at higher frequencies (u_lacunarity apart) and lower weights (u_persistence): each added octave brings finer detail on top.',
  section: 'Noise',
  tags: ['perlinNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'u_octaveCount', 'u_persistence', 'u_lacunarity'],
  docs: [
    'repo/packages/shaders/src/shaders/perlin-noise.ts',
    'repo/packages/shaders-react/src/shaders/perlin-noise.tsx',
    'repo/docs/src/shader-defs/perlin-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
