// a5 example: Incomplete Sibling Groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Incomplete Sibling Groups",
  summary:
    "Click cells under a resolution-2 parent: compact folds a group into its parent only when all four siblings are selected.",
  section: "Compaction",
  tags: ["compact", "count", "getResolution", "isCompactionMarker"],
  docs: ["repo/docs/api-reference/compaction.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
