// Paper Shaders example: Grain Gradient: shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Grain Gradient: shapes',
  summary:
    'The seven values of the shape enum, each drawn with the wrapper preset that shows it best (wave, dots and truchet use pattern sizing, the rest object sizing; sphere has no preset of its own). Same shader, same uniforms, only u_shape and the sizing change.',
  section: 'Gradients',
  tags: ['grainGradientFragmentShader', 'ShaderMount', 'u_shape', 'GrainGradientShapes'],
  docs: [
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
    'repo/docs/src/shader-defs/grain-gradient-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
