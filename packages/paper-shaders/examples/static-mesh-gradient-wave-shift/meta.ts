// Paper Shaders example: Static Mesh Gradient: wave shift
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Mesh Gradient: wave shift',
  summary:
    'u_waveXShift is the phase of the sine wave that bends the gradient along X (needs waveX above 0). The gradient is still, but sweeping the phase slides the whole picture sideways like a flag.',
  section: 'Gradients',
  tags: ['staticMeshGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_waveX', 'u_waveXShift'],
  docs: [
    'repo/packages/shaders/src/shaders/static-mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-mesh-gradient.tsx',
    'repo/docs/src/shader-defs/static-mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
