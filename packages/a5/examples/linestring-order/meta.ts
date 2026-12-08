// a5 example: Cells in Discovery Order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cells in Discovery Order",
  summary: "lineStringToCells returns cells in the order it met them along the route, not sorted. Colour them by that order, then by sorted ID, and see how far apart consecutive IDs sit.",
  section: "Indexing",
  tags: ["lineStringToCells", "cellToLonLat", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
