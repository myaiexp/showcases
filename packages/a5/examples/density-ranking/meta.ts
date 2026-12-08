// a5 example: Ranking Cities by Density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ranking Cities by Density",
  summary:
    "The a5-vs-h3 method on synthetic listings: for each city take the densest cells worth 10 km\u00b2 in total, sum their counts and rank. Equal cell areas make that number of cells the same everywhere.",
  section: "Recipes",
  tags: ["cellArea", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/recipes/a5-vs-h3.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
