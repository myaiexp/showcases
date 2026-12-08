// a5 example: Bit Tags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Bit Tags",
  summary:
    "Sample 64-bit values (cells, the world cell, a marker, unused tags) drawn bit by bit, with value & -value isolating the tag and its trailing zeros deciding what the value is.",
  section: "Technical Details",
  tags: ["isValidCell", "isCompactionMarker", "getResolution", "lonLatToCell"],
  docs: ["repo/docs/technical/bit-tags.md", "repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
