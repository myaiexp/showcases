// pts example: Growing Packing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Growing Packing',
  summary:
    'A PoissonDisk grows a batch of points per frame with sample(), keeping them a radius apart. Points are coloured by order of arrival in Oklch and Create.delaunay re-triangulates the mesh each frame.',
  section: 'Highlights',
  tags: ['PoissonDisk.setup', 'PoissonDisk.sample', 'PoissonDisk.done', 'Create.delaunay', 'Delaunay.delaunay', 'Color.oklch'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
