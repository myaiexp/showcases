// navcat example: Multiple agent sizes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multiple agent sizes',
  summary:
    'One navmesh serves a small, a medium and a large agent: erodeAndMarkWalkableAreas erodes by the smallest radius and paints the spans too narrow for the bigger ones with their own area ids, and a QueryFilter per size refuses those areas, so each takes the narrowest doorway it fits.',
  section: 'Areas and Filters',
  tags: ['erodeAndMarkWalkableAreas', 'QueryFilter', 'passFilter', 'getNodeByRef', 'findPath'],
  docs: ['repo/README.md', 'repo/src/generate/compact-heightfield.ts', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
