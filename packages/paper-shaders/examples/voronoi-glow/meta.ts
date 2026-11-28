// Paper Shaders example: Voronoi: glow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi: glow',
  summary:
    'u_glow is the strength of the radial inner shadow inside each cell, tinted by u_colorGlow: flat tiles at 0, glowing lenses at 1.',
  section: 'Noise',
  tags: ['voronoiFragmentShader', 'ShaderMount', 'setUniforms', 'u_glow', 'u_colorGlow'],
  docs: [
    'repo/packages/shaders/src/shaders/voronoi.ts',
    'repo/packages/shaders-react/src/shaders/voronoi.tsx',
    'repo/docs/src/shader-defs/voronoi-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
