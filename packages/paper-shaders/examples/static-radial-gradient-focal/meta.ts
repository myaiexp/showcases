// Paper Shaders example: Static Radial Gradient: focal point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Radial Gradient: focal point',
  summary:
    'The focal point of the radial gradient sits u_focalDistance away from the centre, at u_focalAngle degrees. Sweeping the angle walks the bright spot round the circle.',
  section: 'Gradients',
  tags: ['staticRadialGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_focalDistance', 'u_focalAngle'],
  docs: [
    'repo/packages/shaders/src/shaders/static-radial-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-radial-gradient.tsx',
    'repo/docs/src/shader-defs/static-radial-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
