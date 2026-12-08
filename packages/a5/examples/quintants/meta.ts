// a5 example: 60 Quintants
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "60 Quintants",
  summary: "The twelve origins each split into five resolution-1 cells, the quintants. They come from getRes0Cells().flatMap(cellToChildren(c, 1)) and are coloured by origin, with the quintant number read from bits 63-58 of each ID.",
  section: "Hierarchy",
  tags: ["getRes0Cells", "cellToChildren", "cellToBoundary", "cellToLonLat"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
