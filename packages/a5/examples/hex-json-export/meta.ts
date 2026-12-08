// a5 example: Aggregates as Hex JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates as Hex JSON",
  summary:
    "The recipe's optional JSON output: per-cell counts keyed by u64ToHex, shown as JSON, then read back with hexToU64 so the map is drawn from the JSON alone.",
  section: "Recipes",
  tags: ["u64ToHex", "hexToU64", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/recipes/paris-restaurant-density.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
