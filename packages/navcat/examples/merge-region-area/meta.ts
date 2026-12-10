// navcat example: Merge region area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Merge region area",
  summary:
    "Regions under this many voxels are merged into a neighbour before polygons are built, so a larger value gives fewer, bigger polygons. generateSoloNavMesh rebuilds the navmesh each time mergeRegionArea changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'mergeRegionArea', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
