// a5 example: Restaurant Density in Paris
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Restaurant Density in Paris",
  summary:
    "The Paris restaurant recipe's counting step in JS: synthetic restaurants along made-up streets are counted per resolution-15 cell with lonLatToCell and coloured by count. The data is synthetic.",
  section: "Recipes",
  tags: ["lonLatToCell", "cellToBoundary", "cellArea"],
  docs: ["repo/docs/recipes/paris-restaurant-density.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
