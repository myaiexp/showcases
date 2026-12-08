// a5 example: Mismatched Resolutions Throw
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mismatched Resolutions Throw",
  summary:
    "contains and union throw when their resolutions differ. The error messages are shown as they come, then the fix: index at coveringResolution.",
  section: "Coverings",
  tags: ["contains", "union", "coveringResolution", "lonLatToCell"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
