// Paper Shaders example: Voronoi
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi',
  summary:
    'Anti-aliased animated Voronoi cells with gaps and an inner glow. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Noise',
  tags: ['voronoiFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorsCount', 'u_stepsPerColor', 'u_colorGlow', 'u_colorGap', 'u_distortion', 'u_gap', 'u_glow'],
  docs: [
    'repo/packages/shaders/src/shaders/voronoi.ts',
    'repo/packages/shaders-react/src/shaders/voronoi.tsx',
    'repo/docs/src/shader-defs/voronoi-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
