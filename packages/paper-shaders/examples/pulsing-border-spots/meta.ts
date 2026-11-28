// Paper Shaders example: Pulsing Border: spots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pulsing Border: spots',
  summary:
    'spots is the number of spots added for each colour, so the border breaks into more, thinner trails as it grows (spotSize sets how wide each one is). Three boxes show 1, 2 and 4.',
  section: 'Shapes & light',
  tags: ['pulsingBorderFragmentShader', 'ShaderMount', 'setUniforms', 'u_spots'],
  docs: [
    'repo/packages/shaders/src/shaders/pulsing-border.ts',
    'repo/packages/shaders-react/src/shaders/pulsing-border.tsx',
    'repo/docs/src/shader-defs/pulsing-border-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
