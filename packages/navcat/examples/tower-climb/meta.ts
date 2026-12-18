// navcat example: Climbing the tower
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Climbing the tower',
  summary:
    'A navmesh over three storeys joined by ramps: climbers tour the yard, the first floor, the top floor and a lookout bridge, and the leader’s findPath route is drawn as it climbs and descends.',
  section: 'Highlights',
  tags: ['generateSoloNavMesh', 'findNearestPoly', 'halfExtents', 'findPath', 'crowd.requestMoveTarget'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/find-path.ts', 'repo/blocks/agents/crowd.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
