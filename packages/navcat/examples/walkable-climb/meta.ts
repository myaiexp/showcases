// navcat example: Walkable climb
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Walkable climb",
  summary:
    "The tallest step an agent can climb: block tops (0.15 to 1.0 m high) join the floor as the limit rises past them, and stay separate islands below it. generateSoloNavMesh rebuilds the navmesh each time walkableClimbWorld changes.",
  section: 'Tuning Options',
  tags: ['generateSoloNavMesh', 'walkableClimbWorld', 'navOptions', 'createNavMeshHelper'],
  docs: ['repo/README.md', 'repo/blocks/generators/generate-solo-nav-mesh.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
