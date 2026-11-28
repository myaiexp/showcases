// Paper Shaders example: Metaballs: count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Metaballs: count',
  summary:
    'count is the number of balls, up to 20; fractional values shrink the last ball. Three boxes show 3, 10 and 20 balls with the Default preset colours.',
  section: 'Shapes & light',
  tags: ['metaballsFragmentShader', 'ShaderMount', 'setUniforms', 'u_count'],
  docs: [
    'repo/packages/shaders/src/shaders/metaballs.ts',
    'repo/packages/shaders-react/src/shaders/metaballs.tsx',
    'repo/docs/src/shader-defs/metaballs-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
