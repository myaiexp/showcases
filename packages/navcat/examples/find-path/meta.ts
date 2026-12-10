// navcat example: Find a path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Find a path',
  summary:
    'Two pins on a walled courtyard and the route findPath returns between them: it snaps both points onto the mesh, runs A*, and string-pulls the polygon path into corner points. Click to place the start and end.',
  section: 'Querying',
  tags: ['findPath', 'findRandomPoint', 'DEFAULT_QUERY_FILTER'],
  docs: ['repo/README.md', 'repo/src/query/find-path.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
