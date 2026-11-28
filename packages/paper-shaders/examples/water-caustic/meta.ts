// Paper Shaders example: Water: caustic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water: caustic',
  summary:
    'caustic is the strength of the bright light pattern that water casts. Three boxes show 0, 0.5 and 1.',
  section: 'Image filters',
  tags: ['waterFragmentShader', 'ShaderMount', 'setUniforms', 'u_caustic'],
  docs: [
    'repo/packages/shaders/src/shaders/water.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/docs/src/shader-defs/water-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
