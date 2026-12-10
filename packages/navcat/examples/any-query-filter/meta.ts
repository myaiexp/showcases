// navcat example: Any query filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Any query filter',
  summary:
    'ANY_QUERY_FILTER lets every polygon through, so its route runs straight across a lava lake. A filter made with createDefaultQueryFilter and excludeFlags set to the lava flag finds the way round; both routes are drawn for the same two points.',
  section: 'Areas and Filters',
  tags: ['ANY_QUERY_FILTER', 'createDefaultQueryFilter', 'excludeFlags', 'markCylinderArea', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/generate/compact-heightfield.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
