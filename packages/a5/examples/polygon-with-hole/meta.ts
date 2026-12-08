// a5 example: Polygon With a Hole
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygon With a Hole",
  summary: "polygonToCells given [outer, hole] rings: cells inside the hole are left out. Toggle the hole to compare the two coverings.",
  section: "Indexing",
  tags: ["polygonToCells", "uncompact", "count", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
