// a5 example: lonLatToCell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "lonLatToCell",
  summary: "Move over the globe or click to index that point: the cell it falls in is drawn, and its 64-bit ID is shown as a bigint and in hex. The slider sets the resolution.",
  section: "Indexing",
  tags: ["lonLatToCell", "cellToBoundary", "u64ToHex"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
