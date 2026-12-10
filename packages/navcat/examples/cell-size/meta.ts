// navcat example: Cell size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cell size",
  summary:
    "The width of one voxel on the floor plan: coarse cells fill the narrow doorways in, fine cells keep them and hug every wall, at the price of a slower build. generateSoloNavMesh rebuilds the navmesh each time cellSize changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'cellSize', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
