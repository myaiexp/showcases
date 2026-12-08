// a5 example: Union of a Multi-Polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Union of a Multi-Polygon",
  summary:
    "Indonesia's polygons covered one by one with polygonToCells, then merged with union into a single covering, as the docs do for a mainland and an island.",
  section: "Coverings",
  tags: ["union", "polygonToCells", "count", "uncompact"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
