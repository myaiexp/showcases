// pts example: Group Op
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Group Op',
  summary:
    'A cloud of Pts plus the pointer is handed to Group.op and Group.ops, which return functions for the hull, centroid and area that can be called whenever they are needed.',
  section: 'Group',
  tags: ['Group.op', 'Group.ops', 'Polygon.convexHull', 'Polygon.centroid', 'Polygon.area'],
  docs: ['repo/guide/md/_0300_Group.md', 'repo/guide/md/_0400_Op.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
