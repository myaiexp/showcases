// a5 example: Exact Covering Area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Exact Covering Area",
  summary:
    "area(covering) equals count times cellArea, exactly. Next to the d3 area of the country polygon it shows how closely the cells approach it as the resolution rises.",
  section: "Coverings",
  tags: ["area", "count", "cellArea", "polygonToCells"],
  docs: ["repo/docs/api-reference/coverings.md", "repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
