// pts example: Angles And Perpendiculars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Angles And Perpendiculars',
  summary:
    'The vector from the centre to the pointer is turned into degrees with Geom.toDegree, wrapped with Geom.boundAngle and back with Geom.toRadian, and its perpendiculars come from Geom.perpendicular.',
  section: 'Num & Shaping',
  tags: ['Geom.toDegree', 'Geom.toRadian', 'Geom.boundAngle', 'Geom.perpendicular', 'Geom.isPerpendicular', 'Pt.angle'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
