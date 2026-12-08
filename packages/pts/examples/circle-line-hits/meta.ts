// pts example: Circle Line Hits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Circle Line Hits',
  summary:
    'Eleven sliding line segments meet a circle that follows the pointer. Circle.intersectLine2D returns the entry and exit points, and none for segments that stop short.',
  section: 'Op',
  tags: ['Circle.intersectLine2D', 'Circle.fromCenter'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
