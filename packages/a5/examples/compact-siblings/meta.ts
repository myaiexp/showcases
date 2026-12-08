// a5 example: compact
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "compact",
  summary:
    "The docs' example: the four children of 0x6a80000000000000 compact back to their parent plus a marker, still standing for four cells at resolution 3.",
  section: "Compaction",
  tags: ["compact", "uncompact", "count", "coveringResolution", "cellToChildren"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
