// Paper Shaders example: Dithering: shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dithering: shapes',
  summary:
    'The seven pattern sources dithering can quantise: simplex noise, warp, dots, wave, ripple, swirl and sphere. Each runs with the wrapper preset that shows it.',
  section: 'Patterns',
  tags: ['ditheringFragmentShader', 'ShaderMount', 'u_shape', 'DitheringShapes'],
  docs: [
    'repo/packages/shaders/src/shaders/dithering.ts',
    'repo/packages/shaders-react/src/shaders/dithering.tsx',
    'repo/docs/src/shader-defs/dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
