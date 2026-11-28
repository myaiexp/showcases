// Paper Shaders example: Fluted Glass: distortion shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fluted Glass: distortion shapes',
  summary:
    'distortionShape picks the profile of each glass rib (GlassDistortionShapes: prism, lens, contour, cascade, flat). Three boxes show prism, lens and cascade; a card steps each through the list.',
  section: 'Image filters',
  tags: ['flutedGlassFragmentShader', 'ShaderMount', 'setUniforms', 'u_distortionShape'],
  docs: [
    'repo/packages/shaders/src/shaders/fluted-glass.ts',
    'repo/packages/shaders-react/src/shaders/fluted-glass.tsx',
    'repo/docs/src/shader-defs/fluted-glass-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
