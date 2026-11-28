// Paper Shaders example: Heatmap: contour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heatmap: contour',
  summary:
    'contour is the strength of the colour bands following the shape contour. Three boxes show 0, 0.5 and 1.',
  section: 'Image filters',
  tags: ['heatmapFragmentShader', 'ShaderMount', 'setUniforms', 'u_contour'],
  docs: [
    'repo/packages/shaders/src/shaders/heatmap.ts',
    'repo/packages/shaders-react/src/shaders/heatmap.tsx',
    'repo/docs/src/shader-defs/heatmap-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
