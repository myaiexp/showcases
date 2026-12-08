// a5 example: Subcells and Supercells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Subcells and Supercells",
  summary: "The docs' example: a resolution-8 cell over Paris, its subcells (the cells at a finer resolution whose centres lie inside it) and a cellToSupercell check on every one of them.",
  section: "Hierarchy",
  tags: ["cellToSubcells", "cellToSupercell", "uncompact", "lonLatToCell", "cellToBoundary", "cellToChildren"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
