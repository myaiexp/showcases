// Paper Shaders example: Voronoi: distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi: distortion',
  summary:
    'u_distortion is the strength of the noise displacement of the cell centres: 0 gives a regular honeycomb, 0.5 loose organic cells.',
  section: 'Noise',
  tags: ['voronoiFragmentShader', 'ShaderMount', 'u_distortion'],
  docs: [
    'repo/packages/shaders/src/shaders/voronoi.ts',
    'repo/packages/shaders-react/src/shaders/voronoi.tsx',
    'repo/docs/src/shader-defs/voronoi-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
