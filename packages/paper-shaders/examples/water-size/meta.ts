// Paper Shaders example: Water: size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water: size',
  summary:
    'size scales the ripple pattern (the React wrapper takes it over the older, reversed effectScale). Three boxes show 0.3, 2 and 6.',
  section: 'Image filters',
  tags: ['waterFragmentShader', 'ShaderMount', 'setUniforms', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/water.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/docs/src/shader-defs/water-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
