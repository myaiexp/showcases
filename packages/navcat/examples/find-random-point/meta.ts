// navcat example: Random points on the navmesh
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Random points on the navmesh',
  summary:
    'Hundreds of findRandomPoint calls scattered over a plaza: the cloud covers every walkable polygon in proportion to its area and never lands on a pillar or bench. A slider sets the sample count.',
  section: 'Querying',
  tags: ['findRandomPoint', 'DEFAULT_QUERY_FILTER'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
