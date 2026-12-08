// a5 example: Cap vs Disk
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cap vs Disk",
  summary:
    "A gridDisk of k hops against the sphericalCap whose radius holds the same number of cells. The cap is round by distance, the disk is stepped by hops, and the cells only one has are coloured.",
  section: "Traversal",
  tags: ["sphericalCap", "gridDisk", "count"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
