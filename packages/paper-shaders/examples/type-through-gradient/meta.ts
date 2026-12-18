// Paper Shaders example: a grain gradient visible only inside big type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Type cut through a gradient',
  summary:
    'The README says the shaders are meant to be "masked with shapes and text". Here a black layer with white letters is multiplied over an animated wave grain gradient, so the colour moves only inside the glyphs. In the full view the letters are editable.',
  section: 'Highlights',
  tags: ['grainGradientFragmentShader', 'GrainGradientShapes', 'getShaderNoiseTexture', 'u_noiseTexture', 'mask', 'mix-blend-mode'],
  docs: [
    'repo/README.md',
    'repo/packages/shaders/src/shaders/grain-gradient.ts',
    'repo/packages/shaders-react/src/shaders/grain-gradient.tsx',
    'repo/docs/src/shader-defs/grain-gradient-def.ts',
    'repo/packages/shaders/src/get-shader-noise-texture.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
