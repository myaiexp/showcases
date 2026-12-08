// pts example: Curve Families
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Curve Families',
  summary:
    'Seven swaying control points drawn through Curve.catmullRom, Curve.cardinal, Curve.bspline and Curve.bezier at once, so you can see which curves pass through the points and which are only pulled toward them.',
  section: 'Curve',
  tags: ['Curve.catmullRom', 'Curve.cardinal', 'Curve.bspline', 'Curve.bezier'],
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
