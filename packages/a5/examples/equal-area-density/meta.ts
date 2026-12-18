// a5 example: Density Without Normalising
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Density Without Normalising",
  summary:
    "Thousands of seeded points arrive around five European cities and are counted per cell with lonLatToCell. Every cell has the same area, so the count is already the density.",
  section: "Highlights",
  tags: ["lonLatToCell", "cellArea", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/cell-info.md", "repo/docs/recipes/a5-vs-h3.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
