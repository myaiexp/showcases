// a5 example: Adjacent Polygons Partition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Adjacent Polygons Partition",
  summary: "Two rectangles share an edge. With 'center' containment their coverings are disjoint, so no cell is counted twice; with 'overlapping' the cells along the shared edge belong to both.",
  section: "Indexing",
  tags: ["polygonToCells", "overlaps", "intersect", "uncompact", "count", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
