// a5 example: Skipping Levels to a Parent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Skipping Levels to a Parent",
  summary: "cellToParent(cell, parentResolution) jumps straight to an ancestor several levels up. Stepping one level at a time with cellToParent(cell) lands on the same cell.",
  section: "Hierarchy",
  tags: ["cellToParent", "getResolution", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
