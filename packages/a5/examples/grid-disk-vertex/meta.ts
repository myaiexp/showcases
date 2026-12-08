// a5 example: gridDiskVertex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "gridDiskVertex",
  summary:
    "Every resolution-10 cell within k hops of a centre cell in Berlin, where cells sharing only a corner count as neighbours too. Click the map to move the centre.",
  section: "Traversal",
  tags: ["gridDiskVertex", "uncompact", "count", "lonLatToCell"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
