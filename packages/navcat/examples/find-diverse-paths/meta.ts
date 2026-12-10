// navcat example: Diverse paths with a custom filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Diverse paths with a custom filter',
  summary:
    'findNodePath run several times between the same pins. A hand-written QueryFilter makes getCost charge more for polygons earlier routes already used, so each run finds a different route; sliders set the penalty and the count.',
  section: 'Custom Pathfinding',
  tags: ['findNodePath', 'QueryFilter', 'getCost', 'passFilter', 'findStraightPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
