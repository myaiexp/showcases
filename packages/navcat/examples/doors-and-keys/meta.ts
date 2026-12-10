// navcat example: Doors and keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Doors and keys',
  summary:
    'Every doorway is painted as its own area, so its polygons can be switched: setting their flags to 0 closes the door for the default query filter and 1 opens it. Close doors and the route between two rooms goes round through the corridor, or stops short when none is left.',
  section: 'Areas and Filters',
  tags: ['markBoxArea', 'getNodeByTileAndPoly', 'DEFAULT_QUERY_FILTER', 'findPath', 'FindNodePathResultFlags'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts', 'repo/src/query/find-path.ts', 'repo/src/generate/compact-heightfield.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
