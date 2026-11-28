// Paper Shaders example: Mesh Gradient: distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Gradient: distortion',
  summary:
    'u_distortion sweeps from 0 to 1 and back: at 0 the colour spots sit in clean blobs, at 1 the organic noise folds them over each other. The slider takes over when you drag it.',
  section: 'Gradients',
  tags: ['meshGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_distortion'],
  docs: [
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/mesh-gradient.tsx',
    'repo/docs/src/shader-defs/mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
