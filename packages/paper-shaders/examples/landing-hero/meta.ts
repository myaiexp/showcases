// Paper Shaders example: a landing-page hero over a mesh gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Landing page hero',
  summary:
    'What the README pitches: a shader as a website background. A headline, lede and button are ordinary children of the element ShaderMount fills, so they sit on top of a slow mesh gradient with a little grain, fitted with cover to the wide box.',
  section: 'Highlights',
  tags: ['ShaderMount', 'meshGradientFragmentShader', 'fit', 'u_grainOverlay', 'u_grainMixer', 'background'],
  docs: [
    'repo/README.md',
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders-react/src/shaders/mesh-gradient.tsx',
    'repo/docs/src/shader-defs/common-param-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
