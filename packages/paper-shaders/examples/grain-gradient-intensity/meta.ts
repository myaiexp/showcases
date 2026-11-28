// Paper Shaders example: Grain Gradient: intensity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grain Gradient: intensity',
  summary:
    'u_intensity is the distortion between the colour bands: 0 gives smooth rings, 1 throws the bands around. Three corner gradients that differ only in that uniform.',
  section: 'Gradients',
  tags: ['grainGradientFragmentShader', 'ShaderMount', 'u_intensity'],
  docs: [
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
    'repo/docs/src/shader-defs/grain-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
