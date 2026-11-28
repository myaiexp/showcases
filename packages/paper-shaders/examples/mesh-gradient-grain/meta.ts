// Paper Shaders example: Mesh Gradient: grain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Gradient: grain',
  summary:
    'The two grain uniforms side by side: u_grainMixer roughens the edges where colours meet, u_grainOverlay lays a black and white speckle over the whole picture.',
  section: 'Gradients',
  tags: ['meshGradientFragmentShader', 'ShaderMount', 'u_grainMixer', 'u_grainOverlay'],
  docs: [
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/mesh-gradient.tsx',
    'repo/docs/src/shader-defs/mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
