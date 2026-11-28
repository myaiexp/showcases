// Paper Shaders example: Pulsing Border: smoke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pulsing Border: smoke',
  summary:
    'smoke adds a noisy shape that extends the border outward; smokeSize (0.6 here) says how far. Three boxes show smoke at 0, 0.5 and 1.',
  section: 'Shapes & light',
  tags: ['pulsingBorderFragmentShader', 'ShaderMount', 'setUniforms', 'u_smoke'],
  docs: [
    'repo/packages/shaders/src/shaders/pulsing-border.ts',
    'repo/packages/shaders-react/src/shaders/pulsing-border.tsx',
    'repo/docs/src/shader-defs/pulsing-border-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
