// Paper Shaders example: Color Panels: density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Panels: density',
  summary:
    'density sets the angle between every two panels, so more of them fit around the axis. Three boxes show 0.5, 2 and 5.',
  section: 'Shapes & light',
  tags: ['colorPanelsFragmentShader', 'ShaderMount', 'setUniforms', 'u_density'],
  docs: [
    'repo/packages/shaders/src/shaders/color-panels.ts',
    'repo/packages/shaders-react/src/shaders/color-panels.tsx',
    'repo/docs/src/shader-defs/color-panels-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
