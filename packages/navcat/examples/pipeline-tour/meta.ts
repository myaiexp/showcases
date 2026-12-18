// navcat example: From triangles to navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'From triangles to navmesh',
  summary:
    'One generateSoloNavMesh call on a two-storey tower, replayed stage by stage from its intermediates: walkable triangles, voxel heightfield, compact heightfield, distance field, regions, contours, polygons, detail mesh and the finished navmesh.',
  section: 'Highlights',
  tags: [
    'generateSoloNavMesh',
    'intermediates',
    'createTriangleAreaIdsHelper',
    'createHeightfieldHelper',
    'createCompactHeightfieldRegionsHelper',
    'createSimplifiedContoursHelper',
    'createPolyMeshDetailHelper',
  ],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts', 'repo/three/debug.ts', 'repo/src/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
