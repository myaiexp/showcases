// a5 example: Children Overlap Their Parent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Children Overlap Their Parent",
  summary: "A parent cell and its four children. The part of each child inside the parent is bright, the part spilling out is dim, and the readout measures the shares by sampling points. Pentagons cannot nest.",
  section: "Hierarchy",
  tags: ["cellToChildren", "cellToParent", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
