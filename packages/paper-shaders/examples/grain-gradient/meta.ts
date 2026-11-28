// Paper Shaders example: Grain Gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grain Gradient',
  summary:
    'Multi-colour gradients with grainy, noise-textured distortion in 7 animated forms. The 6 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Gradients',
  tags: ['grainGradientFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colors', 'u_colorsCount', 'u_softness', 'u_intensity', 'u_noise', 'u_shape', 'GrainGradientShapes'],
  docs: [
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
    'repo/docs/src/shader-defs/grain-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
