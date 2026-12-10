// navcat example: Maximum simplification error
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Maximum simplification error",
  summary:
    "How far a simplified contour may stray from the raw one: zero keeps every voxel step around the round pillars, large values cut them to a few straight edges. generateSoloNavMesh rebuilds the navmesh each time maxSimplificationError changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'maxSimplificationError', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
