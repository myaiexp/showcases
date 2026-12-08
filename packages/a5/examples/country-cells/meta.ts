// a5 example: A Country in Cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Country in Cells",
  summary: "A country's polygons, each filled by polygonToCells and merged with union, then uncompacted to draw. The resolution is picked so every country comes to about a thousand cells.",
  section: "Indexing",
  tags: ["polygonToCells", "union", "uncompact", "count", "cellToBoundary", "cellArea"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/coverings.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
