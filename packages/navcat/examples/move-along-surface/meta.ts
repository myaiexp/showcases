// navcat example: Sliding along walls
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sliding along walls',
  summary:
    'Every frame a ball steps toward a target that may sit behind a wall, and moveAlongSurface clips the step to the navmesh so the ball slides along the boundary. The polygons it visited are lit.',
  section: 'Querying',
  tags: ['moveAlongSurface', 'findNearestPoly', 'createNavMeshPolyHelper'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts', 'repo/three/debug.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
