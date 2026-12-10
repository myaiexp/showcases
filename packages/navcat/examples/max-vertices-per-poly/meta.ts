// navcat example: Maximum vertices per polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Maximum vertices per polygon",
  summary:
    "The most corners a polygon may have: three gives plain triangles, six gives fewer and larger convex polygons. generateSoloNavMesh rebuilds the navmesh each time maxVerticesPerPoly changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'maxVerticesPerPoly', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
