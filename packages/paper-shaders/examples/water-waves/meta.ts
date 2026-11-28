// Paper Shaders example: Water: waves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water: waves',
  summary:
    'waves sets how far the ripples bend the picture. Three boxes show 0, 0.5 and 1 while the water keeps moving.',
  section: 'Image filters',
  tags: ['waterFragmentShader', 'ShaderMount', 'setUniforms', 'u_waves'],
  docs: [
    'repo/packages/shaders/src/shaders/water.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/docs/src/shader-defs/water-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
