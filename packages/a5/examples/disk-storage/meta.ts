// a5 example: Compacted Disk Storage
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Compacted Disk Storage",
  summary:
    "For growing k, a bar chart of how many cells a gridDisk stands for against how many values it stores, with the stored cells outlined on the map.",
  section: "Traversal",
  tags: ["gridDisk", "count", "isCompactionMarker", "getResolution"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md", "repo/docs/api-reference/coverings.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
