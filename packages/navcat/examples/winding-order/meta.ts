// navcat example: Winding order decides what is floor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Winding order decides what is floor',
  summary:
    'navcat follows OpenGL conventions: two identical floor slabs, the right one’s triangles flipping between counter-clockwise and clockwise. markWalkableTriangles reads a clockwise triangle’s normal as pointing down, so no navmesh grows on it.',
  section: 'Getting Started',
  tags: ['markWalkableTriangles', 'createTriangleAreaIdsHelper', 'generateSoloNavMesh', 'winding order'],
  docs: ['repo/README.md', 'repo/src/generate/input-triangle-mesh.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
