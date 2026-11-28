// Paper Shaders example: Color Panels: edges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Color Panels: edges',
  summary:
    'edges is a boolean that outlines each panel with a colour highlight. Two boxes show it off and on, on the Glass preset; a card flips them on a timer.',
  section: 'Shapes & light',
  tags: ['colorPanelsFragmentShader', 'ShaderMount', 'setUniforms', 'u_edges'],
  docs: [
    'repo/packages/shaders/src/shaders/color-panels.ts',
    'repo/packages/shaders-react/src/shaders/color-panels.tsx',
    'repo/docs/src/shader-defs/color-panels-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
