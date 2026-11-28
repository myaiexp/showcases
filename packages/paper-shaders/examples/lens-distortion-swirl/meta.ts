// Paper Shaders example: Lens Distortion: swirl
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lens Distortion: swirl',
  summary:
    'swirl twists the distortion, to the left (negative) or right (positive). Three boxes show -1, 0 and 1.',
  section: 'Image filters',
  tags: ['lensDistortionFragmentShader', 'ShaderMount', 'setUniforms', 'u_swirl'],
  docs: [
    'repo/packages/shaders/src/shaders/lens-distortion.ts',
    'repo/packages/shaders-react/src/shaders/lens-distortion.tsx',
    'repo/docs/src/shader-defs/lens-distortion-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
