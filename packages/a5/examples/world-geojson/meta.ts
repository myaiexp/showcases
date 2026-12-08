// a5 example: All Cells as GeoJSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "All Cells as GeoJSON",
  summary: "The quickstart's loop, live: cellToChildren(0n, resolution) lists every cell, each becomes a GeoJSON feature with its hex ID, and the map and the JSON readout show the same collection.",
  section: "Quickstart",
  tags: ["cellToChildren", "cellToBoundary", "u64ToHex", "lonLatToCell"],
  docs: ["repo/docs/quickstart/javascript.md", "repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
