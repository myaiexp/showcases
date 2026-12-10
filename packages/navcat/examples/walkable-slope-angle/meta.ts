// navcat example: Walkable slope angle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Walkable slope angle",
  summary:
    "The steepest slope an agent can walk: five ramps rise at 15, 25, 35, 45 and 55 degrees, and each one drops out of the navmesh once the limit is below its angle. generateSoloNavMesh rebuilds the navmesh each time walkableSlopeAngleDegrees changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'walkableSlopeAngleDegrees', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
