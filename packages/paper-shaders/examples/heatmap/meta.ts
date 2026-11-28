// Paper Shaders example: Heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Heatmap',
  summary:
    'A processed logo glowing in a gradient of heat colours. The 2 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['heatmapFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_contour', 'u_angle', 'u_noise', 'u_innerGlow', 'u_outerGlow'],
  docs: [
    'repo/packages/shaders/src/shaders/heatmap.ts',
    'repo/packages/shaders-react/src/shaders/heatmap.tsx',
    'repo/docs/src/shader-defs/heatmap-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
