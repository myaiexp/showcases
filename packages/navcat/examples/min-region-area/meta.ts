// navcat example: Minimum region area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Minimum region area",
  summary:
    "Regions smaller than this many voxels are thrown away: six little platforms of 0.3 to 1.2 m each have a tiny region, and the smallest drop out first. generateSoloNavMesh rebuilds the navmesh each time minRegionArea changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'minRegionArea', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
