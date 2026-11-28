// Paper Shaders example: Static Mesh Gradient: positions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Mesh Gradient: positions',
  summary:
    'u_positions is a seed (0 to 100) for where the colour spots land. Same four colours and waves, four seeds, four different pictures.',
  section: 'Gradients',
  tags: ['staticMeshGradientFragmentShader', 'ShaderMount', 'u_positions'],
  docs: [
    'repo/packages/shaders/src/shaders/static-mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-mesh-gradient.tsx',
    'repo/docs/src/shader-defs/static-mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
