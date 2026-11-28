// Paper Shaders example: Mesh Gradient: swirl
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Gradient: swirl',
  summary:
    'u_swirl sweeps from 0 to 1 and back: the vortex pulls the colour spots round the centre of the box. The slider takes over when you drag it.',
  section: 'Gradients',
  tags: ['meshGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_swirl'],
  docs: [
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/mesh-gradient.tsx',
    'repo/docs/src/shader-defs/mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
