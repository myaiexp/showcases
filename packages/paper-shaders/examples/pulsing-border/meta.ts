// Paper Shaders example: Pulsing Border
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pulsing Border',
  summary:
    'Luminous trails of colour merging into a glowing gradient contour. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['pulsingBorderFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_roundness', 'u_thickness', 'u_softness', 'u_aspectRatio', 'u_intensity', 'u_bloom'],
  docs: [
    'repo/packages/shaders/src/shaders/pulsing-border.ts',
    'repo/packages/shaders-react/src/shaders/pulsing-border.tsx',
    'repo/docs/src/shader-defs/pulsing-border-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
