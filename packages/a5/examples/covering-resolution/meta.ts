// a5 example: coveringResolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "coveringResolution",
  summary:
    "compact(cellToChildren(parent, r)) for a slider r: the array is always the parent and a marker, and coveringResolution reads r back from the marker.",
  section: "Compaction",
  tags: ["coveringResolution", "compact", "cellToChildren", "count"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
