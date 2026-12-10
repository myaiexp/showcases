// navcat example: Snapping with findNearestPoly
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snapping with findNearestPoly',
  summary:
    'A probe wanders over a courtyard while bobbing above and below the floor. findNearestPoly snaps it to the closest point of a polygon inside its halfExtents box, which turns red when the box finds nothing.',
  section: 'Querying',
  tags: ['findNearestPoly', 'createFindNearestPolyResult', 'halfExtents'],
  docs: ['repo/README.md', 'repo/src/query/nav-mesh-api.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
