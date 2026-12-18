// a5 example: The Curve Through the Cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Curve Through the Cells",
  summary: "The cells of a region come back from polygonToCells in curve order. A line through their centres, drawn one cell at a time in ID order, finishes one patch of the region before moving on to the next.",
  section: "Highlights",
  tags: ["polygonToCells", "uncompact", "cellToLonLat", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/compaction.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
