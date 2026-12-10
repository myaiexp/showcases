// navcat example: Area costs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Area costs',
  summary:
    'getCost on a QueryFilter multiplies the distance by a cost for the area being crossed: mud costs more, the road less. A slider raises the mud cost until the cheapest route stops going through it and takes the road instead.',
  section: 'Areas and Filters',
  tags: ['QueryFilter', 'getCost', 'markBoxArea', 'getNodeByRef', 'findPath'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/generate/compact-heightfield.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
