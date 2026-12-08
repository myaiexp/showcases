// a5 example: contains
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "contains",
  summary:
    "A point drifts around Spain, is indexed at the covering's resolution, and contains() lights the covering green while it is inside.",
  section: "Coverings",
  tags: ["contains", "coveringResolution", "lonLatToCell"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/compaction.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
