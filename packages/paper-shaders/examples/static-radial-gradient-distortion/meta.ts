// Paper Shaders example: Static Radial Gradient: distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Radial Gradient: distortion',
  summary:
    'u_distortion bends the rings of the radial gradient into a flower; u_distortionFreq sets how many petals. Sweeping the strength from 0 to 1 grows them out of a plain circle.',
  section: 'Gradients',
  tags: ['staticRadialGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_distortion', 'u_distortionFreq'],
  docs: [
    'repo/packages/shaders/src/shaders/static-radial-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-radial-gradient.tsx',
    'repo/docs/src/shader-defs/static-radial-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
