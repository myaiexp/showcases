// Paper Shaders example: Mesh Gradient with its four presets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh Gradient',
  summary:
    'Up to 10 colour spots moving along their own paths, bent by organic noise (distortion) and a vortex (swirl). The four presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Gradients',
  tags: ['meshGradientFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_distortion', 'u_swirl', 'u_grainMixer', 'u_grainOverlay', 'meshGradientMeta'],
  docs: [
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/mesh-gradient.tsx',
    'repo/docs/src/shader-defs/mesh-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
