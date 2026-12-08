// a5 example: uncompact
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "uncompact",
  summary:
    "Italy's compacted covering expanded one stored cell at a time, each parent turning into its children in curve order.",
  section: "Compaction",
  tags: ["uncompact", "polygonToCells", "union", "isCompactionMarker"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
