// navcat example: Why halfExtents matters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Why halfExtents matters',
  summary:
    'One probe floating above the floor, queried twice with findNearestPoly: a small halfExtents box usually finds nothing, a large one always snaps. Sliders resize both boxes.',
  section: 'Querying',
  tags: ['findNearestPoly', 'halfExtents'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
