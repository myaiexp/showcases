// navcat example: Cell height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cell height",
  summary:
    "The vertical size of a voxel, over six blocks of rising height: coarse heights round the blocks to a few levels, so the walkable surface above them shifts. generateSoloNavMesh rebuilds the navmesh each time cellHeight changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'cellHeight', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
