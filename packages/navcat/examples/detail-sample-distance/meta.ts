// navcat example: Detail sample distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Detail sample distance",
  summary:
    "The spacing of height samples inside each polygon, on rolling hills: a wide spacing leaves few detail triangles, a narrow one adds a fan that follows the ground closely. generateSoloNavMesh rebuilds the navmesh each time detailSampleDistanceVoxels changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'detailSampleDistanceVoxels', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
