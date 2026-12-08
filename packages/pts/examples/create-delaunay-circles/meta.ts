// pts example: Delaunay Circumcircles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Delaunay Circumcircles',
  summary:
    'Delaunay.delaunay(false) returns every triangle together with its circumcircle. Random sites plus the pointer are triangulated live and each circle is drawn, showing that no site falls inside a circle.',
  section: 'Create',
  tags: ['Create.delaunay', 'Delaunay.delaunay', 'DelaunayShape'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
