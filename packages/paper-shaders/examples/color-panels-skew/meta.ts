// Paper Shaders example: Color Panels: skew
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Panels: skew',
  summary:
    'angle1 (with angle2) skews every panel; the sign picks the lean. Three boxes show -1, 0 and 1.',
  section: 'Shapes & light',
  tags: ['colorPanelsFragmentShader', 'ShaderMount', 'setUniforms', 'u_angle1'],
  docs: [
    'repo/packages/shaders/src/shaders/color-panels.ts',
    'repo/packages/shaders-react/src/shaders/color-panels.tsx',
    'repo/docs/src/shader-defs/color-panels-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
