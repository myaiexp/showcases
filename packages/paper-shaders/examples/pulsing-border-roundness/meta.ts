// Paper Shaders example: Pulsing Border: roundness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pulsing Border: roundness',
  summary:
    'roundness is the border radius of the glowing contour: 0 is a sharp rectangle, 1 a pill or circle. Three boxes show 0, 0.5 and 1 with every other parameter from the Default preset; a slider per box sets its own value.',
  section: 'Shapes & light',
  tags: ['pulsingBorderFragmentShader', 'ShaderMount', 'setUniforms', 'u_roundness'],
  docs: [
    'repo/packages/shaders/src/shaders/pulsing-border.ts',
    'repo/packages/shaders-react/src/shaders/pulsing-border.tsx',
    'repo/docs/src/shader-defs/pulsing-border-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
