// a5 example: A Covering Pipeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Covering Pipeline",
  summary:
    "The docs' example processing flow on France and Germany: cover, union, intersect with a cap near Bern, subtract a cap near Luxembourg, then area and contains, one step at a time.",
  section: "Coverings",
  tags: ["polygonToCells", "union", "intersect", "difference", "sphericalCap", "area", "contains"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/traversal.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
