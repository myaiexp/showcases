// navcat example: Roads, mud and water
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Roads, mud and water',
  summary:
    'Areas painted with markBoxArea and markConvexPolyArea before regions are built, then two QueryFilters price them: the orange walker keeps to the cheap road and its bridge, the cyan wader goes straight through mud and river.',
  section: 'Highlights',
  tags: ['markBoxArea', 'markConvexPolyArea', 'QueryFilter', 'getCost', 'passFilter', 'getNodeByRef', 'findPath'],
  docs: [
    'repo/README.md',
    'repo/src/generate/compact-heightfield.ts',
    'repo/src/query/nav-mesh-api.ts',
    'repo/src/query/find-path.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
