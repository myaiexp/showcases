// a5 example: Uncompacted in Curve Order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Uncompacted in Curve Order",
  summary:
    "Portugal's covering uncompacted, with a line through the cells in output order: each stored parent's children form one contiguous block.",
  section: "Compaction",
  tags: ["uncompact", "cellToLonLat", "polygonToCells", "union"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
