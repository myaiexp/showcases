// Paper Shaders example: Perlin Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Perlin Noise',
  summary:
    'Two-colour Perlin noise with adjustable octaves, persistence and lacunarity. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Noise',
  tags: ['perlinNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorFront', 'u_proportion', 'u_softness', 'u_octaveCount', 'u_persistence', 'u_lacunarity'],
  docs: [
    'repo/packages/shaders/src/shaders/perlin-noise.ts',
    'repo/packages/shaders-react/src/shaders/perlin-noise.tsx',
    'repo/docs/src/shader-defs/perlin-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
