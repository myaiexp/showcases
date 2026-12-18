// Paper Shaders example: a transparent dot grid over a mesh gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two shaders layered',
  summary:
    'Shaders compose like any other elements. A static dot grid whose colorBack is fully transparent sits in a child element of a moving mesh gradient, so the dots, with random size and opacity ranges, float over the colour. Each ShaderMount owns its own canvas and WebGL context.',
  section: 'Highlights',
  tags: ['ShaderMount', 'dotGridFragmentShader', 'meshGradientFragmentShader', 'u_colorBack', 'u_sizeRange', 'u_opacityRange', 'transparency'],
  docs: [
    'repo/packages/shaders/src/shaders/dot-grid.ts',
    'repo/packages/shaders-react/src/shaders/dot-grid.tsx',
    'repo/docs/src/shader-defs/dot-grid-def.ts',
    'repo/packages/shaders/src/shaders/mesh-gradient.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
