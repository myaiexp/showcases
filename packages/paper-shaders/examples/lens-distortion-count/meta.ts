// Paper Shaders example: Lens Distortion: count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lens Distortion: count',
  summary:
    'count is the number of lens strips the picture is bent through (integer, 2 to 50). Three boxes show 2, 8 and 30.',
  section: 'Image filters',
  tags: ['lensDistortionFragmentShader', 'ShaderMount', 'setUniforms', 'u_count'],
  docs: [
    'repo/packages/shaders/src/shaders/lens-distortion.ts',
    'repo/packages/shaders-react/src/shaders/lens-distortion.tsx',
    'repo/docs/src/shader-defs/lens-distortion-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
