// navcat example: A fan of navmesh raycasts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A fan of navmesh raycasts',
  summary:
    'Rays leave a moving point in every direction along the navmesh surface. raycast reports t, the fraction of the ray that stayed on the mesh, and hitNormal, the normal of the boundary edge it struck.',
  section: 'Querying',
  tags: ['raycast', 'findNearestPoly', 'hitNormal'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
