// Paper Shaders example: Dithering: types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dithering: types',
  summary:
    'The four dither types: random scatter, and ordered 2x2, 4x4 and 8x8 Bayer matrices. Same sphere, same two colours; only u_type changes.',
  section: 'Patterns',
  tags: ['ditheringFragmentShader', 'ShaderMount', 'u_type', 'DitheringTypes'],
  docs: [
    'repo/packages/shaders/src/shaders/dithering.ts',
    'repo/packages/shaders-react/src/shaders/dithering.tsx',
    'repo/docs/src/shader-defs/dithering-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
