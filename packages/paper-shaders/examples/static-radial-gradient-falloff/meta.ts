// Paper Shaders example: Static Radial Gradient: falloff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Radial Gradient: falloff',
  summary:
    'u_falloff (-1 to 1) is the gradient decay: 0 spreads the colours evenly, negative values crowd them to the edge, positive values to the centre.',
  section: 'Gradients',
  tags: ['staticRadialGradientFragmentShader', 'ShaderMount', 'u_falloff'],
  docs: [
    'repo/packages/shaders/src/shaders/static-radial-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-radial-gradient.tsx',
    'repo/docs/src/shader-defs/static-radial-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
