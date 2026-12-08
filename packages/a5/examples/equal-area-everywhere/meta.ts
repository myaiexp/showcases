// a5 example: Equal Area Everywhere
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Equal Area Everywhere",
  summary:
    "Every cell of a resolution on a flat world map, coloured by how large it looks and then by its true cellArea: stretched near the poles on the map, identical in fact.",
  section: "Cell Info",
  tags: ["cellArea", "getRes0Cells", "cellToChildren"],
  docs: ["repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
