// Paper Shaders example: Static Radial Gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Radial Gradient',
  summary:
    'A still radial gradient with up to 10 colours, a movable focal point, falloff, distortion and grain. The 4 presets the React package ships are one setUniforms() call each; the panel edits every documented parameter live, and a card turns the still picture slowly.',
  section: 'Gradients',
  tags: ['staticRadialGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_colorBack', 'u_colors', 'u_colorsCount', 'u_radius', 'u_focalDistance', 'u_focalAngle', 'u_falloff', 'u_mixing', 'u_distortion', 'u_distortionShift', 'u_distortionFreq', 'u_grainMixer', 'u_grainOverlay'],
  docs: [
    'repo/packages/shaders/src/shaders/static-radial-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-radial-gradient.tsx',
    'repo/docs/src/shader-defs/static-radial-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
