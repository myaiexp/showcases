// Paper Shaders example: Color Panels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Panels',
  summary:
    'Glowing translucent panels rotating around a central axis. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['colorPanelsFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_density', 'u_angle1', 'u_angle2', 'u_length', 'u_edges', 'u_blur'],
  docs: [
    'repo/packages/shaders/src/shaders/color-panels.ts',
    'repo/packages/shaders-react/src/shaders/color-panels.tsx',
    'repo/docs/src/shader-defs/color-panels-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
