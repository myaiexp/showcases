// Paper Shaders example: Simplex Noise: softness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Simplex Noise: softness',
  summary:
    'u_softness is the colour transition sharpness: 0 gives flat contour bands, 1 a smooth blend. Three Default palettes that differ only in softness.',
  section: 'Noise',
  tags: ['simplexNoiseFragmentShader', 'ShaderMount', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/simplex-noise.ts',
    'repo/packages/shaders-react/src/shaders/simplex-noise.tsx',
    'repo/docs/src/shader-defs/simplex-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
