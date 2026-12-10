// navcat example: Walkable height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Walkable height",
  summary:
    "Agent height: floor under a beam is walkable only when the clearance (0.8, 1.2, 1.6, 2.0 and 2.4 m) is at least this tall, so taller agents lose the floor under the low beams. generateSoloNavMesh rebuilds the navmesh each time walkableHeightWorld changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'walkableHeightWorld', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
