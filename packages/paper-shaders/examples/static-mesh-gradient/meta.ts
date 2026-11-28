// Paper Shaders example: Static Mesh Gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static Mesh Gradient',
  summary:
    'A still mesh gradient with up to 10 colour spots, two-direction wave warping, blend sharpness and grain. The 4 presets the React package ships are one setUniforms() call each; the panel edits every documented parameter live, and a card turns the still picture slowly.',
  section: 'Gradients',
  tags: ['staticMeshGradientFragmentShader', 'ShaderMount', 'setUniforms', 'u_colors', 'u_colorsCount', 'u_positions', 'u_waveX', 'u_waveXShift', 'u_waveY', 'u_waveYShift', 'u_mixing', 'u_grainMixer', 'u_grainOverlay'],
  docs: [
    'repo/packages/shaders/src/shaders/static-mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/static-mesh-gradient.tsx',
    'repo/docs/src/shader-defs/static-mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
