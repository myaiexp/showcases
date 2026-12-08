// pts example: Perpendicular Lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Perpendicular Lines',
  summary:
    'Ninety random points each drop a line to the nearest spot on a path that runs from the corner through the pointer. Line.perpendicularFromPt finds the spots.',
  section: 'Op',
  tags: ['Line.perpendicularFromPt', 'Create.distributeRandom'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
