// a5 example: overlaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "overlaps",
  summary:
    "Two turning, drifting polygons are covered at resolution 8 and change colour the moment overlaps() says they share a cell.",
  section: "Coverings",
  tags: ["overlaps", "polygonToCells", "count"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
