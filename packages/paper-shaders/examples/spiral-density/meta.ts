// Paper Shaders example: Spiral: density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral: density',
  summary:
    'u_density is the spacing falloff that simulates perspective: 0 is a flat, evenly spaced spiral, 1 packs the turns toward the centre like a tunnel.',
  section: 'Patterns',
  tags: ['spiralFragmentShader', 'ShaderMount', 'setUniforms', 'u_density'],
  docs: [
    'repo/packages/shaders/src/shaders/spiral.ts',
    'repo/packages/shaders-react/src/shaders/spiral.tsx',
    'repo/docs/src/shader-defs/spiral-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
