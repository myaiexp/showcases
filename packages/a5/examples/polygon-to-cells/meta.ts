// a5 example: polygonToCells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "polygonToCells",
  summary: "The docs' bounding box around central Paris, filled with cells by polygonToCells and uncompacted to one resolution. The slider changes the resolution; the polygon outline stays on top.",
  section: "Indexing",
  tags: ["polygonToCells", "uncompact", "count", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
