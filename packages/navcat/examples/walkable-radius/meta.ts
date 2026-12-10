// navcat example: Walkable radius
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Walkable radius",
  summary:
    "Agent radius: the floor is eroded by it, so a wider agent loses the narrow doorways in the wall (0.4, 0.7, 1.0, 1.4 and 2.0 m wide) and keeps a bigger margin from walls. generateSoloNavMesh rebuilds the navmesh each time walkableRadiusWorld changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'walkableRadiusWorld', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
