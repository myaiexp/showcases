// a5 example: Covering Algebra
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Covering Algebra",
  summary:
    "Spain, Portugal and a 350 km cap around Madrid are covered at resolution 8, then combined with union, intersect and difference in turn. The caption counts the cells and measures the area of each result.",
  section: "Highlights",
  tags: ["union", "intersect", "difference", "sphericalCap", "polygonToCells", "count", "area"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/traversal.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
