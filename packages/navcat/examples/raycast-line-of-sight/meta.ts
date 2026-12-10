// navcat example: Line of sight with raycast
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line of sight with raycast',
  summary:
    'Two markers move around a walled courtyard and raycast tests the segment between them along the mesh. It draws green when the ray reaches t = 1 and red up to the wall where it stops.',
  section: 'Querying',
  tags: ['raycast', 'findNearestPoly'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-search.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
