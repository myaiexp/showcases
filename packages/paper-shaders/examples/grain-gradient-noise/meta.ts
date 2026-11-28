// Paper Shaders example: Grain Gradient: noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grain Gradient: noise',
  summary:
    'u_noise is the grainy overlay: 0 leaves the gradient clean, 1 breaks it into sand. Three Ripple gradients that differ only in that one uniform.',
  section: 'Gradients',
  tags: ['grainGradientFragmentShader', 'ShaderMount', 'u_noise'],
  docs: [
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
    'repo/docs/src/shader-defs/grain-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
