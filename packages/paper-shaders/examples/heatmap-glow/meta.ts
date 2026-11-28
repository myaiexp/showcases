// Paper Shaders example: Heatmap: glow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heatmap: glow',
  summary:
    'outerGlow is the visibility of the heat outside the logo shape (innerGlow does the same inside). Three boxes show 0, 0.5 and 1.',
  section: 'Image filters',
  tags: ['heatmapFragmentShader', 'ShaderMount', 'setUniforms', 'u_outerGlow'],
  docs: [
    'repo/packages/shaders/src/shaders/heatmap.ts',
    'repo/packages/shaders-react/src/shaders/heatmap.tsx',
    'repo/docs/src/shader-defs/heatmap-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
