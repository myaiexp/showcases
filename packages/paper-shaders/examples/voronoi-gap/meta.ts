// Paper Shaders example: Voronoi: gap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi: gap',
  summary:
    'u_gap is the width of the border between cells, drawn in u_colorGap: from seamless colour to a stained-glass lattice.',
  section: 'Noise',
  tags: ['voronoiFragmentShader', 'ShaderMount', 'setUniforms', 'u_gap', 'u_colorGap'],
  docs: [
    'repo/packages/shaders/src/shaders/voronoi.ts',
    'repo/packages/shaders-react/src/shaders/voronoi.tsx',
    'repo/docs/src/shader-defs/voronoi-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
