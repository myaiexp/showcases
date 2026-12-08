// a5 example: The Compaction Marker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Compaction Marker",
  summary:
    "The marker 0xf0RR000000000040 for every resolution from 0 to 30, split into quintant 60, the resolution byte and the tag, with isCompactionMarker and an empty cellToBoundary.",
  section: "Compaction",
  tags: ["isCompactionMarker", "isValidCell", "cellToBoundary", "u64ToHex"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/technical/bit-tags.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
