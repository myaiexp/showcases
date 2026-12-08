// pts example: Sheared Rectangle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sheared Rectangle',
  summary:
    'A rectangle made from a centre and a size, its four corners taken as a Group, and a shear that swings back and forth every five seconds.',
  section: 'Get started',
  tags: ['Rectangle.fromCenter', 'Rectangle.corners', 'Group.shear2D', 'Num.cycle', 'Pt.$divide'],
  docs: ['repo/guide/md/_0100_Get_started.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
