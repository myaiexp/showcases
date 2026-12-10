// navcat example: Portals and string pulling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Portals and string pulling',
  summary:
    'Between each pair of neighbouring polygons on a node path, getPortalPoints gives the shared edge. findStraightPath pulls a string through all of those gates and keeps only the corners.',
  section: 'Querying',
  tags: ['findNodePath', 'getPortalPoints', 'findStraightPath'],
  docs: ['repo/README.md', 'repo/src/query/find-straight-path.ts', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
