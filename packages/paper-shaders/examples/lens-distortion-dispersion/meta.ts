// Paper Shaders example: Lens Distortion: dispersion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lens Distortion: dispersion',
  summary:
    'dispersion splits the red, green and blue channels like a prism (dispersionShift and dispersionColor refine it). Three boxes show 0, 0.5 and 1.',
  section: 'Image filters',
  tags: ['lensDistortionFragmentShader', 'ShaderMount', 'setUniforms', 'u_dispersion'],
  docs: [
    'repo/packages/shaders/src/shaders/lens-distortion.ts',
    'repo/packages/shaders-react/src/shaders/lens-distortion.tsx',
    'repo/docs/src/shader-defs/lens-distortion-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
