// navcat example: Include and exclude flags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Include and exclude flags',
  summary:
    'Each polygon carries flag bits. createDefaultQueryFilter passes a polygon that has any of includeFlags and none of excludeFlags: here the ground is WALK and a river across the yard is SWIM, so toggling the flags decides whether a route may wade across, must, or exists at all.',
  section: 'Areas and Filters',
  tags: ['createDefaultQueryFilter', 'includeFlags', 'excludeFlags', 'getNodeByTileAndPoly', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
