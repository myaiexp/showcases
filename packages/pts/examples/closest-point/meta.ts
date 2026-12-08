// pts example: Closest Point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Closest Point',
  summary:
    'The Op guide\'s first sketch: a hundred random Pts are sorted by distance to the pointer, and the nearest is painted red with a line to the pointer.',
  section: 'Op',
  tags: ['Array.sort', 'Create.distributeRandom', 'Pt.magnitudeSq'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
