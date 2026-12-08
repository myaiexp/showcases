// pts example: Pointer Triangles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer Triangles',
  summary:
    'Pairs of neighbouring corners of a sheared square each join the pointer to form four triangles. Group.segments cuts the pairs and Array push adds the pointer.',
  section: 'Get started',
  tags: ['Group.segments', 'Group.shear2D', 'form.polygons', 'space.pointer'],
  docs: ['repo/guide/md/_0100_Get_started.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
