// a5 example: The World Cell
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The World Cell",
  summary: "The ID 0n stands for the whole world, one level above the twelve origins. It has no boundary, its centre is [0, 0], it is the parent of every origin and its children at resolution r are every cell there is.",
  section: "Hierarchy",
  tags: ["cellToBoundary", "cellToLonLat", "cellToParent", "cellToChildren", "getRes0Cells", "getResolution"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
