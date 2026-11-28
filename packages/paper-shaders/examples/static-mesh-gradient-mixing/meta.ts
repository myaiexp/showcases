// Paper Shaders example: Static Mesh Gradient: mixing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Mesh Gradient: mixing',
  summary:
    'u_mixing sets how colours blend: 0 gives hard stripes, 0.5 a smooth gradient, 1 a gradual blend. The Sunset preset at three values.',
  section: 'Gradients',
  tags: ['staticMeshGradientFragmentShader', 'ShaderMount', 'u_mixing'],
  docs: [
    'repo/packages/shaders/src/shaders/static-mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-mesh-gradient.tsx',
    'repo/docs/src/shader-defs/static-mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
