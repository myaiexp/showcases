// a5 example: Logical vs Spatial Parent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Logical vs Spatial Parent",
  summary: "Cells at resolution 9 around Paris, coloured by the coarse cell cellToSupercell puts them in. Where cellToParent, the logical parent, names a different cell, the cell gets a red outline.",
  section: "Hierarchy",
  tags: ["cellToParent", "cellToSupercell", "sphericalCap", "uncompact", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/traversal.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
