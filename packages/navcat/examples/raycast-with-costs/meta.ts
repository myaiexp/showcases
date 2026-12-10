// navcat example: Ray path costs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ray path costs',
  summary:
    'A ray from a fixed pin to a moving end point. raycastWithCosts walks the same polygons as raycast but also adds up the query filter cost of the stretch it covered, shown as pathCost.',
  section: 'Querying',
  tags: ['raycastWithCosts', 'pathCost', 'INVALID_NODE_REF'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
