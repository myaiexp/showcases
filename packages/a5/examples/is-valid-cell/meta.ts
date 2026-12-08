// a5 example: isValidCell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "isValidCell",
  summary:
    "A list of 64-bit values with isValidCell's verdict on each: cells, the world cell, a compaction marker, the docs' fd00000000000000 and random values. Type a hex value of your own.",
  section: "Cell Info",
  tags: ["isValidCell", "isCompactionMarker", "hexToU64", "getResolution"],
  docs: ["repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/compaction.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
