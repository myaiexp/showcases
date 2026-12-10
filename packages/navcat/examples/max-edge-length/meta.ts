// navcat example: Maximum edge length
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Maximum edge length",
  summary:
    "Contour edges longer than this many voxels are split, so a shorter limit cuts the empty hall into more, smaller polygons; zero never splits. generateSoloNavMesh rebuilds the navmesh each time maxEdgeLength changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'maxEdgeLength', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
