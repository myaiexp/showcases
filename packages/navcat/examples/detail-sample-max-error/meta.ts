// navcat example: Detail sample max error
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Detail sample max error",
  summary:
    "How far the detail mesh may sit from the true ground before it adds a vertex: a large error leaves coarse triangles on the hills, a small one subdivides them until they match. generateSoloNavMesh rebuilds the navmesh each time detailSampleMaxErrorVoxels changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'detailSampleMaxErrorVoxels', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
