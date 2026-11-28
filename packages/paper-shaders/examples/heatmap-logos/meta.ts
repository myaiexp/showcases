// Paper Shaders example: Heatmap: logos
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heatmap: logos',
  summary:
    'toProcessedHeatmap() prepares a logo alpha shape for the shader, which fills it with a moving gradient of heat colours. Three painted logos on the Default preset; the panel selects process another.',
  section: 'Image filters',
  tags: ['heatmapFragmentShader', 'ShaderMount', 'toProcessedHeatmap', 'u_image'],
  docs: [
    'repo/packages/shaders/src/shaders/heatmap.ts',
    'repo/packages/shaders-react/src/shaders/heatmap.tsx',
    'repo/docs/src/shader-defs/heatmap-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
