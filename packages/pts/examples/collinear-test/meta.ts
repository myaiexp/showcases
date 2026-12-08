// pts example: Collinear Test
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collinear Test',
  summary:
    'Two Pts define a line and the pointer is a third. Line.collinear turns the line green when the three are on one straight path, and sideOfPt2D says which side the pointer is on.',
  section: 'Op',
  tags: ['Line.collinear', 'Line.sideOfPt2D'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
